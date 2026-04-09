import express, { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router: Router = express.Router();
const prisma = new PrismaClient();

// Get all versions for a token
router.get('/:tokenId', async (req: Request, res: Response) => {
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get specific version
router.get('/:tokenId/:versionId', async (req: Request, res: Response) => {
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
