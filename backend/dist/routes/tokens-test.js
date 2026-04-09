"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.get('/', (req, res) => {
    res.json({ message: 'Tokens endpoint - mock data only' });
});
router.get('/:tokenId', (req, res) => {
    res.json({ message: 'Get token - mock data only' });
});
exports.default = router;
//# sourceMappingURL=tokens-test.js.map