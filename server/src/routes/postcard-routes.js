import { Router } from "express";
import {
  createDraft, updateDraft, deleteDraft, sendPostcard, listSent,
  openDelivery, saveToMailbox, listMailbox, revokeDelivery
} from "../controllers/postcard-controller.js";
import { requireAuth } from "../middleware/require-auth.js";

const router = Router();

router.post("/deliveries/open", openDelivery);
router.use(requireAuth);
router.post("/postcards", createDraft);
router.get("/postcards/sent", listSent);
router.patch("/postcards/:id", updateDraft);
router.delete("/postcards/:id", deleteDraft);
router.post("/postcards/:id/send", sendPostcard);
router.post("/postcards/:id/revoke", revokeDelivery);
router.post("/mailbox/save", saveToMailbox);
router.get("/mailbox", listMailbox);

export default router;
