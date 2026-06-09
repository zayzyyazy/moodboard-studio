import html2canvas from 'html2canvas';
import { exportCreativeSummary } from './exportSummary';

export async function exportBoardPng(element: HTMLElement, filename: string) {
  const canvas = await html2canvas(element, {
    backgroundColor: '#f4f0eb',
    scale: 2,
    useCORS: true,
    logging: false
  });
  const link = document.createElement('a');
  link.download = `${filename.replace(/[^\w\s-]/g, '').trim() || 'moodboard'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export { exportCreativeSummary };
