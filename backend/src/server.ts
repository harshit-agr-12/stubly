import app from './app.js';
import dotenv from 'dotenv';
import seedAdmin from './scripts/seedAdmin.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

seedAdmin();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});