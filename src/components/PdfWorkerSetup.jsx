'use client'

import { usePdfjs } from '../lib/pdfjsClient';

export default function PdfWorkerSetup() {
  usePdfjs();
  return null;
}