/**
 * storyExporter.js — html-to-image wrapper for IG Story card export
 */
import { toPng, toJpeg } from 'html-to-image';

/**
 * Generate a PNG image from a DOM element
 * @param {HTMLElement} node - The DOM element to capture
 * @param {Object} options - Export options
 * @returns {Promise<string>} Data URL of the generated image
 */
export async function generateStoryPng(node, options = {}) {
  const {
    width = 1080,
    height = 1920,
    quality = 1,
    backgroundColor = '#0A0E1A',
  } = options;

  try {
    const dataUrl = await toPng(node, {
      width,
      height,
      pixelRatio: 1,
      backgroundColor,
      quality,
      style: {
        transform: 'scale(1)',
        transformOrigin: 'top left',
      },
      filter: (domNode) => {
        // Exclude elements with data-exclude attribute
        if (domNode.dataset && domNode.dataset.exclude === 'true') {
          return false;
        }
        return true;
      },
    });
    return dataUrl;
  } catch (error) {
    console.error('Story export error:', error);
    throw new Error('Failed to generate story image. Please try again.');
  }
}

/**
 * Generate a JPEG image from a DOM element (smaller file size)
 * @param {HTMLElement} node - The DOM element to capture
 * @param {Object} options - Export options
 * @returns {Promise<string>} Data URL of the generated image
 */
export async function generateStoryJpeg(node, options = {}) {
  const {
    width = 1080,
    height = 1920,
    quality = 0.92,
    backgroundColor = '#0A0E1A',
  } = options;

  try {
    const dataUrl = await toJpeg(node, {
      width,
      height,
      pixelRatio: 1,
      backgroundColor,
      quality,
    });
    return dataUrl;
  } catch (error) {
    console.error('Story JPEG export error:', error);
    throw new Error('Failed to generate story image.');
  }
}

/**
 * Download a data URL as a file
 * @param {string} dataUrl - The image data URL
 * @param {string} filename - Download filename
 */
export function downloadImage(dataUrl, filename = 'runpulse-story.png') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Copy image to clipboard (if supported)
 * @param {string} dataUrl - The image data URL
 * @returns {Promise<boolean>} Whether copy was successful
 */
export async function copyImageToClipboard(dataUrl) {
  try {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob }),
    ]);
    return true;
  } catch (error) {
    console.warn('Clipboard copy not supported:', error);
    return false;
  }
}

/**
 * Share image using Web Share API (mobile)
 * @param {string} dataUrl - The image data URL
 * @param {string} title - Share title
 * @returns {Promise<boolean>} Whether share was successful
 */
export async function shareImage(dataUrl, title = 'My RunPulse Stats') {
  try {
    if (!navigator.share || !navigator.canShare) {
      return false;
    }

    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const file = new File([blob], 'runpulse-story.png', { type: 'image/png' });

    if (navigator.canShare({ files: [file] })) {
      await navigator.share({
        title,
        text: 'Check out my running stats!',
        files: [file],
      });
      return true;
    }
    return false;
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.warn('Share failed:', error);
    }
    return false;
  }
}

/**
 * Generate filename based on run data and date
 * @param {Object} runData - Run data object
 * @param {string} template - Template name
 * @returns {string} Generated filename
 */
export function generateFilename(runData, template = 'story') {
  const date = runData?.started_at
    ? new Date(runData.started_at).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0];
  return `runpulse-${template}-${date}.png`;
}

/**
 * Full export flow: generate + download
 * @param {HTMLElement} node - DOM element to capture
 * @param {Object} runData - Run data for filename
 * @param {string} templateName - Template name for filename
 * @param {Object} options - Export options
 */
export async function exportStoryCard(node, runData, templateName = 'story', options = {}) {
  const dataUrl = await generateStoryPng(node, options);
  const filename = generateFilename(runData, templateName);
  downloadImage(dataUrl, filename);
  return dataUrl;
}
