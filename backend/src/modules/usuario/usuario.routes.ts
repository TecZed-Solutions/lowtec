import { Router } from "express";
import {
  globalRateLimit,
  loginRateLimit,
  restrictRateLimit,
} from "../../utils/rateLimit.service.js";
import { usuarioController } from "./usuario.controller.js";
import { usuarioMiddleware } from "../../middleware/usuarioMiddleware.js";
import { uploadAvatar } from "../../middleware/uploadMiddleware.js";

const rotaUsuario = Router();

rotaUsuario.get("/me", usuarioMiddleware, usuarioController.getInfoUsuario);

rotaUsuario.post(
  "/registro",
  restrictRateLimit,
  usuarioController.registroLocal,
);

rotaUsuario.post(
  "/verificar-email",
  restrictRateLimit,
  usuarioController.verificarEmailLocal,
);

rotaUsuario.patch(
  "/ativar-conta",
  restrictRateLimit,
  usuarioController.ativarConta,
);

rotaUsuario.post(
  "/reenviar-ativacao",
  restrictRateLimit,
  usuarioController.reenviarAtivacao,
);

rotaUsuario.post("/login-local", loginRateLimit, usuarioController.loginLocal);

rotaUsuario.post("/login-google", usuarioController.loginGoogle);

rotaUsuario.post("/logout", usuarioController.logout);

rotaUsuario.post(
  "/enviar-reset-token",
  restrictRateLimit,
  usuarioController.sendTokenPassword,
);

rotaUsuario.post(
  "/verificar-reset-token",
  usuarioController.verificarTokenPassword,
);

rotaUsuario.patch(
  "/atualizar-senha-token",
  restrictRateLimit,
  usuarioController.redefinirSenhaToken,
);

rotaUsuario.patch(
  "/atualizar-senha",
  restrictRateLimit,
  usuarioMiddleware,
  usuarioController.redefinirSenha,
);

//.patch devido a ser uma atualização parcial do registro (seria PUT caso seja uma atualização total).
rotaUsuario.patch(
  "/atualizar-foto",
  usuarioMiddleware,
  uploadAvatar,
  usuarioController.updateFoto,
);

rotaUsuario.patch(
  "/atualizar-perfil",
  usuarioMiddleware,
  usuarioController.updatePerfil,
);

export default {
  path: "/usuario",
  router: rotaUsuario,
};
