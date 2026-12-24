import assert from "node:assert/strict";
import { before, beforeEach, mock, test } from "node:test";

type FakeProduct = {
  id: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  stock: number;
};

type FakeCartItem = {
  productId: string;
  name: string;
  slug: string;
  qty: string;
  image: string;
  price: number;
  color?: string | null;
  size?: string | null;
};

type CartTotals = {
  itemsPrice: number;
  shippingPrice: number;
  totalPrice: number;
};

type FakeCart = CartTotals & {
  id: string;
  userId: string | null;
  sessionCartId: string;
  items: FakeCartItem[];
  createdAt: Date;
};

type FakeAddress = {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  city: string;
  streetAddress: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

type FakeOrder = CartTotals & {
  id: string;
  userId: string | null;
  shippingAddress: unknown;
  paymentMethod: string;
  paymentResult: unknown | null;
  isPaid: boolean;
  paidAt: Date | null;
  isDelivered: boolean;
  deliveredAt: Date | null;
  createdAt: Date;
};

type FakeOrderItem = {
  orderId: string;
  productId: string;
  qty: number;
  price: number;
  name: string;
  slug: string;
  image: string;
};

type ZarinpalRequest = {
  Amount: number;
  CallbackURL: string;
  Description: string;
  Email?: string;
};

type TestState = {
  session: { user: { id: string } } | null;
  sessionCartId: string | null;
  products: FakeProduct[];
  carts: FakeCart[];
  addresses: FakeAddress[];
  orders: FakeOrder[];
  orderItems: FakeOrderItem[];
  cartUpdates: Array<{ id: string; data: Record<string, unknown> }>;
  zarinpalRequests: ZarinpalRequest[];
};

const errorMessages: Record<string, string> = {
  cartChanged:
    "Your cart or order total has changed. Please review the updated total and confirm again.",
  cartEmpty: "Your cart is empty.",
  orderNotFound: "Order not found",
  authRequired: "Please sign in to continue.",
};

function createState(): TestState {
  return {
    session: { user: { id: "user-1" } },
    sessionCartId: "session-1",
    products: [],
    carts: [],
    addresses: [
      {
        id: "address-1",
        userId: "user-1",
        label: "Home",
        fullName: "Test User",
        city: "Tehran",
        streetAddress: "Test Street",
        postalCode: "1234567890",
        country: "Iran",
        isDefault: true,
      },
    ],
    orders: [],
    orderItems: [],
    cartUpdates: [],
    zarinpalRequests: [],
  };
}

let state = createState();

type FakePrisma = {
  product: {
    findUnique(args: { where: { id: string } }): Promise<FakeProduct | null>;
    findMany(args: {
      where?: { id?: { in: string[] } };
    }): Promise<FakeProduct[]>;
    updateMany(args: {
      where: { id: string; stock?: { gte: number } };
      data: { stock?: { decrement: number } };
    }): Promise<{ count: number }>;
  };
  cart: {
    findFirst(args: {
      where: {
        userId?: string | null;
        sessionCartId?: string;
      };
    }): Promise<FakeCart | null>;
    findUnique(args: { where: { id: string } }): Promise<FakeCart | null>;
    create(args: {
      data: {
        userId?: string | null;
        sessionCartId: string;
        items: FakeCartItem[];
      } & CartTotals;
    }): Promise<FakeCart>;
    update(args: {
      where: { id: string };
      data: Partial<CartTotals> & { items?: FakeCartItem[] };
    }): Promise<FakeCart>;
    delete(args: { where: { id: string } }): Promise<FakeCart>;
  };
  address: {
    findMany(args: { where: { userId: string } }): Promise<FakeAddress[]>;
  };
  order: {
    create(args: {
      data: {
        userId: string;
        shippingAddress: unknown;
        paymentMethod: string;
      } & CartTotals;
    }): Promise<FakeOrder>;
    findFirst(args: {
      where: { id: string; userId: string };
      include?: unknown;
    }): Promise<
      | (FakeOrder & {
          orderitems: FakeOrderItem[];
          user: { name: string; email: string } | null;
        })
      | null
    >;
    update(args: {
      where: { id: string };
      data: { paymentResult?: unknown };
    }): Promise<FakeOrder>;
  };
  orderItem: {
    createMany(args: { data: FakeOrderItem[] }): Promise<{ count: number }>;
  };
  $transaction<T>(callback: (tx: FakePrisma) => Promise<T>): Promise<T>;
};

function cloneCart(cart: FakeCart): FakeCart {
  return { ...cart, items: cart.items.map((item) => ({ ...item })) };
}

const fakePrisma: FakePrisma = {
  product: {
    async findUnique({ where }) {
      return state.products.find((product) => product.id === where.id) ?? null;
    },
    async findMany({ where } = {}) {
      const ids = where?.id?.in;
      return ids
        ? state.products.filter((product) => ids.includes(product.id))
        : [...state.products];
    },
    async updateMany({ where, data }) {
      const product = state.products.find((item) => item.id === where.id);
      const minimum = where.stock?.gte ?? 0;
      const decrement = data.stock?.decrement ?? 0;

      if (!product || product.stock < minimum) return { count: 0 };

      product.stock -= decrement;
      return { count: 1 };
    },
  },
  cart: {
    async findFirst({ where }) {
      const matches = state.carts
        .filter((cart) =>
          Object.entries(where).every(
            ([key, value]) => cart[key as keyof FakeCart] === value,
          ),
        )
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      return matches[0] ? cloneCart(matches[0]) : null;
    },
    async findUnique({ where }) {
      const cart = state.carts.find((item) => item.id === where.id);
      return cart ? cloneCart(cart) : null;
    },
    async create({ data }) {
      const cart: FakeCart = {
        id: `cart-${state.carts.length + 1}`,
        userId: data.userId ?? null,
        sessionCartId: data.sessionCartId,
        items: data.items.map((item) => ({ ...item })),
        itemsPrice: data.itemsPrice,
        shippingPrice: data.shippingPrice,
        totalPrice: data.totalPrice,
        createdAt: new Date(),
      };

      state.carts.push(cart);
      return cloneCart(cart);
    },
    async update({ where, data }) {
      const index = state.carts.findIndex((cart) => cart.id === where.id);

      if (index === -1) throw new Error("Cart not found");

      state.cartUpdates.push({ id: where.id, data });
      const current = state.carts[index];
      const updated: FakeCart = {
        ...current,
        ...data,
        items: data.items
          ? data.items.map((item) => ({ ...item }))
          : current.items,
      };
      state.carts[index] = updated;
      return cloneCart(updated);
    },
    async delete({ where }) {
      const index = state.carts.findIndex((cart) => cart.id === where.id);

      if (index === -1) throw new Error("Cart not found");

      const [deleted] = state.carts.splice(index, 1);
      return cloneCart(deleted);
    },
  },
  address: {
    async findMany({ where }) {
      return state.addresses.filter(
        (address) => address.userId === where.userId,
      );
    },
  },
  order: {
    async create({ data }) {
      const order: FakeOrder = {
        id: `order-${state.orders.length + 1}`,
        userId: data.userId,
        shippingAddress: data.shippingAddress,
        paymentMethod: data.paymentMethod,
        paymentResult: null,
        itemsPrice: data.itemsPrice,
        shippingPrice: data.shippingPrice,
        totalPrice: data.totalPrice,
        isPaid: false,
        paidAt: null,
        isDelivered: false,
        deliveredAt: null,
        createdAt: new Date(),
      };

      state.orders.push(order);
      return { ...order };
    },
    async findFirst({ where }) {
      const order = state.orders.find(
        (item) => item.id === where.id && item.userId === where.userId,
      );

      if (!order) return null;

      return {
        ...order,
        orderitems: state.orderItems.filter(
          (item) => item.orderId === order.id,
        ),
        user: { name: "Test User", email: "test@example.com" },
      };
    },
    async update({ where, data }) {
      const index = state.orders.findIndex((order) => order.id === where.id);

      if (index === -1) throw new Error("Order not found");

      const updated: FakeOrder = { ...state.orders[index], ...data };
      state.orders[index] = updated;
      return { ...updated };
    },
  },
  orderItem: {
    async createMany({ data }) {
      state.orderItems.push(...data);
      return { count: data.length };
    },
  },
  async $transaction(callback) {
    return callback(fakePrisma);
  },
};

const fakeZarinpal = {
  async PaymentRequest(params: ZarinpalRequest) {
    state.zarinpalRequests.push(params);
    return {
      status: 100,
      url: "https://zarinpal.test/pay",
      authority: "A00000000000000000000000000000000001",
    };
  },
  async PaymentVerification() {
    return { status: 100, refId: "123" };
  },
};

mock.module("next/headers", {
  namedExports: {
    cookies: async () => ({
      get: (name: string) =>
        name === "sessionCartId" && state.sessionCartId
          ? { value: state.sessionCartId }
          : undefined,
    }),
  },
});

mock.module("@/lib/auth", {
  namedExports: {
    auth: async () => state.session,
  },
});

mock.module("@/lib/prisma", {
  namedExports: {
    prisma: fakePrisma,
  },
});

mock.module("@/lib/zarinpal", {
  namedExports: {
    zarinpal: fakeZarinpal,
  },
});

mock.module("next-intl/server", {
  namedExports: {
    getTranslations: async () => (key: string) => errorMessages[key] ?? key,
  },
});

type CartActions = typeof import("@/features/cart/actions/cart.action");
type OrderActions = typeof import("@/features/order/action/order.action");
type PaymentActions = typeof import("@/features/payment/actions/payment.action");

let addItemToCart: CartActions["addItemToCart"];
let getMyCart: CartActions["getMyCart"];
let createOrder: OrderActions["createOrder"];
let requestZarinpalPayment: PaymentActions["requestZarinpalPayment"];

before(async () => {
  const [cartActions, orderActions, paymentActions] = await Promise.all([
    import("@/features/cart/actions/cart.action"),
    import("@/features/order/action/order.action"),
    import("@/features/payment/actions/payment.action"),
  ]);

  addItemToCart = cartActions.addItemToCart;
  getMyCart = cartActions.getMyCart;
  createOrder = orderActions.createOrder;
  requestZarinpalPayment = paymentActions.requestZarinpalPayment;
});

beforeEach(() => {
  state = createState();
});

function addProduct(overrides: Partial<FakeProduct> = {}): FakeProduct {
  const index = state.products.length + 1;
  const product: FakeProduct = {
    id: `product-${index}`,
    slug: `product-${index}`,
    name: `Product ${index}`,
    image: `/product-${index}.jpg`,
    price: 250_000,
    stock: 10,
    ...overrides,
  };
  state.products.push(product);
  return product;
}

function cartLine(product: FakeProduct, qty = 1): FakeCartItem {
  return {
    productId: product.id,
    name: product.name,
    slug: product.slug,
    qty: String(qty),
    image: product.image,
    price: product.price,
  };
}

function seedCart(
  product: FakeProduct,
  qty: number,
  totals: CartTotals,
): FakeCart {
  const cart: FakeCart = {
    id: `cart-${state.carts.length + 1}`,
    userId: "user-1",
    sessionCartId: "session-1",
    items: [cartLine(product, qty)],
    ...totals,
    createdAt: new Date(),
  };
  state.carts.push(cart);
  return cart;
}

function expectData<T>(
  result: { data: T } | { error: { code: string; message: string } },
): T {
  if ("error" in result) {
    assert.fail(`Expected success, got ${result.error.code}: ${result.error.message}`);
  }
  return result.data;
}

test("legacy cart below the free-shipping threshold is recalculated", async () => {
  const product = addProduct({ price: 250_000 });
  seedCart(product, 1, {
    itemsPrice: 250_000,
    shippingPrice: 0,
    totalPrice: 250_000,
  });

  const cart = await getMyCart();

  assert.ok(cart);
  assert.equal(cart.itemsPrice, "250000");
  assert.equal(cart.shippingPrice, "100");
  assert.equal(cart.totalPrice, "250100");
  assert.equal(cart.items.length, 1);
  assert.equal(cart.items[0].qty, "1");
  assert.equal(state.carts[0].shippingPrice, 100);
  assert.equal(state.carts[0].totalPrice, 250_100);
  assert.equal(state.cartUpdates.length, 1);

  // Subsequent reads of a current cart must not write again.
  await getMyCart();
  assert.equal(state.cartUpdates.length, 1);
});

test("legacy cart above the free-shipping threshold is recalculated", async () => {
  const product = addProduct({ price: 600_000 });
  seedCart(product, 1, {
    itemsPrice: 600_000,
    shippingPrice: 100,
    totalPrice: 600_100,
  });

  const cart = await getMyCart();

  assert.ok(cart);
  assert.equal(cart.itemsPrice, "600000");
  assert.equal(cart.shippingPrice, "0");
  assert.equal(cart.totalPrice, "600000");
  assert.equal(state.carts[0].shippingPrice, 0);
  assert.equal(state.carts[0].totalPrice, 600_000);
});

test("legacy cart exactly at the threshold pays shipping", async () => {
  const product = addProduct({ price: 250_000 });
  seedCart(product, 2, {
    itemsPrice: 500_000,
    shippingPrice: 0,
    totalPrice: 500_000,
  });

  const cart = await getMyCart();

  assert.ok(cart);
  assert.equal(cart.itemsPrice, "500000");
  assert.equal(cart.shippingPrice, "100");
  assert.equal(cart.totalPrice, "500100");
  assert.equal(cart.items[0].qty, "2");
});

test("new carts use the current free-shipping policy", async () => {
  const first = addProduct({ price: 250_000 });
  const second = addProduct({ price: 300_000 });

  const created = expectData(
    await addItemToCart({
      productId: first.id,
      name: "Tampered name",
      slug: "tampered",
      qty: "1",
      image: "/tampered.jpg",
      price: 1,
    }),
  );

  assert.equal(created.items.length, 1);
  assert.equal(created.items[0].price, 250_000);
  assert.equal(state.carts[0].itemsPrice, 250_000);
  assert.equal(state.carts[0].shippingPrice, 100);
  assert.equal(state.carts[0].totalPrice, 250_100);

  expectData(
    await addItemToCart({
      productId: second.id,
      name: second.name,
      slug: second.slug,
      qty: "1",
      image: second.image,
      price: second.price,
    }),
  );

  assert.equal(state.carts[0].itemsPrice, 550_000);
  assert.equal(state.carts[0].shippingPrice, 0);
  assert.equal(state.carts[0].totalPrice, 550_000);
});

test("review totals match the created order totals", async () => {
  const product = addProduct({ price: 250_000, stock: 5 });
  seedCart(product, 1, {
    itemsPrice: 250_000,
    shippingPrice: 0,
    totalPrice: 250_000,
  });

  const reviewed = await getMyCart();
  assert.ok(reviewed);

  const result = expectData(
    await createOrder("Zarinpal", Number(reviewed.totalPrice)),
  );

  assert.equal(state.orders.length, 1);
  const order = state.orders[0];
  assert.equal(result.orderId, order.id);
  assert.equal(order.itemsPrice, Number(reviewed.itemsPrice));
  assert.equal(order.shippingPrice, Number(reviewed.shippingPrice));
  assert.equal(order.totalPrice, Number(reviewed.totalPrice));
  assert.equal(order.totalPrice, 250_100);
  assert.equal(state.carts.length, 0);
  assert.equal(state.products[0].stock, 4);
});

test("cart changes between review and order require a new confirmation", async () => {
  const product = addProduct({ price: 250_000, stock: 10 });
  const cart = seedCart(product, 1, {
    itemsPrice: 250_000,
    shippingPrice: 100,
    totalPrice: 250_100,
  });

  const reviewed = await getMyCart();
  assert.ok(reviewed);
  const staleTotal = Number(reviewed.totalPrice);

  // Another tab changes the quantity after the customer reviewed the order.
  const liveCart = state.carts.find((item) => item.id === cart.id);
  assert.ok(liveCart);
  liveCart.items = [cartLine(product, 3)];
  liveCart.itemsPrice = 750_000;
  liveCart.shippingPrice = 0;
  liveCart.totalPrice = 750_000;

  const staleAttempt = await createOrder("Zarinpal", staleTotal);

  assert.ok("error" in staleAttempt);
  if ("error" in staleAttempt) {
    assert.equal(staleAttempt.error.code, "CART_CHANGED");
    assert.equal(staleAttempt.error.message, errorMessages.cartChanged);
  }
  assert.equal(state.orders.length, 0);
  assert.equal(state.carts.length, 1);
  assert.equal(state.products[0].stock, 10);

  const refreshed = await getMyCart();
  assert.ok(refreshed);
  assert.equal(refreshed.totalPrice, "750000");

  // A forged client total cannot skip the fresh review.
  const forgedAttempt = await createOrder("Zarinpal", 1);
  assert.ok("error" in forgedAttempt);
  if ("error" in forgedAttempt) {
    assert.equal(forgedAttempt.error.code, "CART_CHANGED");
  }
  assert.equal(state.orders.length, 0);

  const confirmed = expectData(
    await createOrder("Zarinpal", Number(refreshed.totalPrice)),
  );
  assert.equal(state.orders.length, 1);
  assert.equal(state.orders[0].id, confirmed.orderId);
  assert.equal(state.orders[0].totalPrice, 750_000);
  assert.equal(state.products[0].stock, 7);
});

test("product price changes are shown on review before ordering", async () => {
  const product = addProduct({ price: 250_000, stock: 5 });
  seedCart(product, 1, {
    itemsPrice: 250_000,
    shippingPrice: 100,
    totalPrice: 250_100,
  });

  const reviewed = await getMyCart();
  assert.ok(reviewed);
  assert.equal(reviewed.totalPrice, "250100");

  product.price = 300_000;

  const staleAttempt = await createOrder("Zarinpal", 250_100);
  assert.ok("error" in staleAttempt);
  if ("error" in staleAttempt) {
    assert.equal(staleAttempt.error.code, "CART_CHANGED");
  }
  assert.equal(state.orders.length, 0);

  const refreshed = await getMyCart();
  assert.ok(refreshed);
  assert.equal(refreshed.itemsPrice, "300000");
  assert.equal(refreshed.shippingPrice, "100");
  assert.equal(refreshed.totalPrice, "300100");
  assert.equal(refreshed.items[0].price, 300_000);

  const confirmed = expectData(await createOrder("Zarinpal", 300_100));
  assert.equal(state.orders.length, 1);
  assert.equal(state.orders[0].id, confirmed.orderId);
  assert.equal(state.orders[0].totalPrice, 300_100);
});

test("Zarinpal receives the stored order amount", async () => {
  const product = addProduct({ price: 750_000, stock: 5 });
  seedCart(product, 1, {
    itemsPrice: 750_000,
    shippingPrice: 0,
    totalPrice: 750_000,
  });

  const reviewed = await getMyCart();
  assert.ok(reviewed);
  const { orderId } = expectData(
    await createOrder("Zarinpal", Number(reviewed.totalPrice)),
  );
  const order = state.orders[0];

  assert.equal(order.id, orderId);
  assert.equal(order.totalPrice, 750_000);

  const payment = expectData(await requestZarinpalPayment(orderId, "en"));

  assert.equal(payment.url, "https://zarinpal.test/pay");
  assert.equal(state.zarinpalRequests.length, 1);
  assert.equal(state.zarinpalRequests[0].Amount, order.totalPrice);
  assert.equal(state.zarinpalRequests[0].Amount, 750_000);
  assert.deepEqual(state.orders[0].paymentResult, {
    authority: "A00000000000000000000000000000000001",
    status: "PENDING",
  });

  state.session = { user: { id: "other-user" } };
  const forbidden = await requestZarinpalPayment(orderId, "en");
  assert.ok("error" in forbidden);
  if ("error" in forbidden) {
    assert.equal(forbidden.error.code, "ORDER_NOT_FOUND");
  }
  assert.equal(state.zarinpalRequests.length, 1);
});
