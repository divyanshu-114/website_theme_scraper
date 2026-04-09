"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
// Get all versions for a token
router.get('/:tokenId', async (req, res) => {
    try {
        const { tokenId } = req.params;
        const versions = await prisma.versionHistory.findMany({
            where: { tokenId },
            orderBy: { changedAt: 'desc' },
        });
        if (versions.length === 0) {
            return res.status(404).json({ error: 'No versions found' });
        }
        res.json(versions);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Get specific version
router.get('/:tokenId/:versionId', async (req, res) => {
    try {
        const { tokenId, versionId } = req.params;
        const version = await prisma.versionHistory.findFirst({
            where: {
                id: versionId,
                tokenId,
            },
        });
        if (!version) {
            return res.status(404).json({ error: 'Version not found' });
        }
        res.json(version);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=versions.js.map