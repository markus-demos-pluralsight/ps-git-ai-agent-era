import {z} from "zod";

export const idNumberRequestSchema = z.object({
  params: z.object({id: z.coerce.number()}),
});

export const idUUIDRequestSchema = z.object({
  params: z.object({id: z.string().uuid()}),
});

export const itemIdNumberRequestSchema = z.object({
  params: z.object({itemId: z.coerce.number()}),
});

export const itemListRequestSchema = z.object({
  query: z.object({
    sortBy: z.enum(["id", "name"]).optional(),
    sortDirection: z.enum(["asc", "desc"]).optional(),
  }),
});

export const idItemIdUUIDRequestSchema = z.object({
  params: z.object({id: z.string().uuid(), itemId: z.coerce.number()}),
});

export type Item = {
  id: number;
  name: string;
  categoryId: number;
  category?: Category;
  imageUrl?: string;
  staffReview?: string;
};

export type ItemDetail = Item & {
  description: string | null;
};

export const itemDTO = z.object({
  id: z.optional(z.coerce.number()),
  name: z.string(),
  description: z.nullable(z.string()),
  categoryId: z.coerce.number(),
});

export type ItemDTO = z.infer<typeof itemDTO>;

export const itemDTORequestSchema = z.object({
  body: itemDTO,
});

export const queryRequestSchema = z.object({
  params: z.object({query: z.string()}),
});

export type Category = {
  id: number;
  title: string;
  description: string | null;
  createdAt: Date;
};

export const categoryDTO = z.object({
  title: z.string(),
  description: z.nullable(z.string()),
});

export type CategoryDTO = z.infer<typeof categoryDTO>;

export const categoryDTORequestSchema = z.object({
  body: categoryDTO,
});

export type Customer = {
  id: string;
  name: string;
  email: string;
};

export const customerDTO = z.object({
  id: z.optional(z.string()),
  name: z.string(),
  email: z.string().email(),
});

export type CustomerDTO = z.infer<typeof customerDTO>;

export const customerDTORequestSchema = z.object({
  body: customerDTO,
});

export type BasicOrder = {
  id: string;
  status: string;
  createdAt: Date;
};

export type Order = BasicOrder & {
  customer: Customer;
};

export type OrderDetail = Order & {
  items: OrderItem[];
};

export type OrderItem = {
  orderId: string;
  item: Item;
  quantity: number;
};

export const orderItemDTO = z.object({
  itemId: z.number(),
  quantity: z.number(),
});

export const orderDTO = z.object({
  id: z.optional(z.string().uuid()),
  customerId: z.string().uuid(),
  status: z.optional(z.string()),
});

export const pagingRequestSchema = z.object({
  query: z.object({start: z.coerce.number(), size: z.coerce.number()}),
});

export const orderDTORequestSchema = z.object({
  body: orderDTO,
});

export const orderItemsDTORequestSchema = z.object({
  params: z.object({id: z.string().uuid()}),
  body: z.array(orderItemDTO),
});

export type OrderDTO = z.infer<typeof orderDTO>;

export type orderItemDTO = z.infer<typeof orderItemDTO>;

export type Review = {
  id: string;
  itemId: number;
  customerId: string;
  rating: number;
  content: string | null;
  createdAt: Date;
};

export const reviewDTO = z.object({
  customerId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  content: z.string().nullable(),
});

export type ReviewDTO = z.infer<typeof reviewDTO>;

export const reviewDTORequestSchema = z.object({
  params: z.object({itemId: z.coerce.number()}),
  body: reviewDTO,
});

export const reviewIdItemIdRequestSchema = z.object({
  params: z.object({
    itemId: z.coerce.number(),
    id: z.string().uuid(),
  }),
});
