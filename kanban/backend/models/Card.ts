import mongoose from 'mongoose';

const cardSchema = new mongoose.Schema({
  text: String,
  comments: { type: String, default: '' }, 
  columnId: { type: mongoose.Schema.Types.ObjectId, ref: 'Column' },
  order: Number,
  color: { type: String, default: '#f9fafb' },
});

export default mongoose.model('Card', cardSchema);
