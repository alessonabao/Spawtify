import express from 'express'
import { generateUploadURL } from "../scripts/s3.js"

const router = express.Router();

router.use(express.static('front'))

router.get('/', async (req, res) => {
  const url = await generateUploadURL()
  res.send({url})
})

export default router;