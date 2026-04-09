"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
// Get all tokens
router.get('/', async (req, res) => {
    try {
        const tokens = await prisma.designToken.findMany({
            include: { lockedTokens: true },
            orderBy: { createdAt: 'desc' },
        });
        res.json(tokens);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Get token by ID with version history
router.get('/:tokenId', async (req, res) => {
    try {
        const { tokenId } = req.params;
        const token = await prisma.designToken.findUnique({
            where: { id: tokenId },
            include: {
                lockedTokens: true,
                versionHistory: { orderBy: { changedAt: 'desc' }, take: 20 },
            },
        });
        if (!token)
            return res.status(404).json({ error: 'Token not found' });
        res.json(token);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Update token (respects locked fields)
router.put('/:tokenId', async (req, res) => {
    try {
        const { tokenId } = req.params;
        const { colors, typography, spacing } = req.body;
        const token = await prisma.designToken.findUnique({
            where: { id: tokenId },
            include: { lockedTokens: true },
        });
        if (!token)
            return res.status(404).json({ error: 'Token not found' });
        // Build set of all locked field paths
        const lockedFields = new Set();
        token.lockedTokens.forEach((lt) => {
            lt.lockedFields.forEach((field) => lockedFields.add(field));
        });
        const updateData = {};
        if (colors && typeof colors === 'object') {
            const current = JSON.parse(JSON.stringify(token.colors || {}));
            Object.entries(colors).forEach(([key, value]) => {
                if (!lockedFields.has(`colors.${key}`))
                    current[key] = value;
            });
            updateData.colors = current;
        }
        if (typography && typeof typography === 'object') {
            const current = JSON.parse(JSON.stringify(token.typography || {}));
            Object.entries(typography).forEach(([key, value]) => {
                if (!lockedFields.has(`typography.${key}`))
                    current[key] = value;
            });
            updateData.typography = current;
        }
        if (spacing && typeof spacing === 'object') {
            const current = JSON.parse(JSON.stringify(token.spacing || {}));
            Object.entries(spacing).forEach(([key, value]) => {
                if (!lockedFields.has(`spacing.${key}`))
                    current[key] = value;
            });
            updateData.spacing = current;
        }
        // Record version history
        await prisma.versionHistory.create({
            data: {
                tokenId,
                beforeState: { colors: token.colors, typography: token.typography, spacing: token.spacing },
                afterState: updateData,
                changeType: 'update',
            },
        });
        const updatedToken = await prisma.designToken.update({
            where: { id: tokenId },
            data: updateData,
            include: { lockedTokens: true },
        });
        res.json(updatedToken);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Toggle lock — add or remove specific fields from the locked list
router.post('/:tokenId/lock', async (req, res) => {
    try {
        const { tokenId } = req.params;
        const { fields, isLocked } = req.body;
        let lockedToken = await prisma.lockedToken.findUnique({ where: { tokenId } });
        const currentFields = lockedToken?.lockedFields || [];
        let newFields;
        if (isLocked) {
            // Add fields (deduplicated)
            newFields = [...new Set([...currentFields, ...(fields || [])])];
        }
        else {
            // Remove specific fields
            newFields = currentFields.filter((f) => !(fields || []).includes(f));
        }
        if (newFields.length === 0) {
            if (lockedToken) {
                await prisma.lockedToken.delete({ where: { tokenId } });
            }
            lockedToken = null;
        }
        else if (lockedToken) {
            lockedToken = await prisma.lockedToken.update({
                where: { tokenId },
                data: { lockedFields: newFields },
            });
        }
        else {
            lockedToken = await prisma.lockedToken.create({
                data: { tokenId, lockedFields: newFields },
            });
        }
        res.json({ success: true, lockedFields: newFields, lockedToken });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=tokens.js.map