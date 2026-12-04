import { Router } from "express";
import { usuarioMiddleware } from "../../middleware/usuarioMiddleware.js";
import {
  createPaymentRateLimit,
  globalRateLimit,
  pedidoRateLimit,
} from "../../utils/rateLimit.service.js";
import { pagamentoController } from "./pagamento.controller.js";
const rotaPagamento = Router();

rotaPagamento.get(
  "/todos",
  usuarioMiddleware,
  pagamentoController.getPagamentosUsuario,
);

rotaPagamento.post(
  "/create",
  createPaymentRateLimit,
  usuarioMiddleware,
  pagamentoController.create,
);

rotaPagamento.post(
  "/create-without-user",
  createPaymentRateLimit,
  pagamentoController.createWithoutUser,
);

rotaPagamento.post(
  "/:id/status",
  pedidoRateLimit,
  pagamentoController.getStatusPedido,
);

rotaPagamento.post(
  "/:id/download",
  pedidoRateLimit,
  pagamentoController.downloadPedido,
);

export default {
  path: "/pagamento",
  router: rotaPagamento,
};
