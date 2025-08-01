import express, { Request, Response, NextFunction } from 'express';
import Column from '../models/Column';
import Card from '../models/Card';
import { authMiddleware } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/express';

const router = express.Router();

router.use(authMiddleware);

// Helper to safely get user ID
function getUserId(req: Request): string {
  return (req as AuthenticatedRequest).user.id;
}

// Check if the current user owns the specified column
async function checkColumnOwnership(columnId: string, userId: string): Promise<boolean> {
  const column = await Column.findById(columnId);
  return !!(column && column.userId?.toString() === userId);
}

// Get all columns and cards
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const columns = await Column.find({ userId }).lean();
    const cards = await Card.find({ columnId: { $in: columns.map(c => c._id) } }).lean();
    res.json({ columns, cards });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new column
router.post('/column', async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { title } = req.body as { title: string };
    const col = await Column.create({ title, userId });
    res.json(col);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete column and its cards
router.delete('/column/:id', async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    if (!await checkColumnOwnership(req.params.id, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await Column.findByIdAndDelete(req.params.id);
    await Card.deleteMany({ columnId: req.params.id });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update column
router.put('/column/:id', async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    if (!await checkColumnOwnership(req.params.id, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { title } = req.body as { title: string };
    const col = await Column.findByIdAndUpdate(req.params.id, { title }, { new: true });
    res.json(col);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create card
router.post('/card', async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const ownsColumn = await checkColumnOwnership(req.body.columnId, userId);
    if (!ownsColumn) return res.status(403).json({ message: 'Unauthorized' });

    const card = await Card.create(req.body);
    res.json(card);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update card
router.put('/card/:id', async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const card = await Card.findById(req.params.id);
    if (!card || !card.columnId) return res.status(404).json({ message: 'Card not found' });

    const ownsColumn = await checkColumnOwnership(card.columnId.toString(), userId);
    if (!ownsColumn) return res.status(403).json({ message: 'Unauthorized' });

    const updatedCard = await Card.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedCard);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete card
router.delete('/card/:id', async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const card = await Card.findById(req.params.id);
    if (!card || !card.columnId) return res.status(404).json({ message: 'Card not found' });

    const ownsColumn = await checkColumnOwnership(card.columnId.toString(), userId);
    if (!ownsColumn) return res.status(403).json({ message: 'Unauthorized' });

    await Card.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
