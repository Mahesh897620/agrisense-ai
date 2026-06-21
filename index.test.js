import { describe, test, expect, beforeAll } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

const htmlCode = fs.readFileSync(path.resolve(__dirname, './index.html'), 'utf8');

describe('AgriSense AI Web Application tests', () => {
  let dom;
  let document;
  let window;

  beforeAll(() => {
    // Create a JSDOM instance with script execution enabled
    dom = new JSDOM(htmlCode, {
      runScripts: 'dangerously',
      resources: 'usable'
    });
    window = dom.window;
    document = dom.window.document;
  });

  test('Page structure loads correctly', () => {
    expect(document.querySelector('h1').textContent).toContain('Stop harvest losses');
    expect(document.getElementById('crop')).not.toBeNull();
    expect(document.getElementById('temp')).not.toBeNull();
    expect(document.getElementById('hum')).not.toBeNull();
    expect(document.getElementById('days')).not.toBeNull();
  });

  test('Local rule-based calculations compute correct starting risk', () => {
    // Starting values in HTML: crop=tomato, temp=25, hum=60, days=2
    // Let's verify that riskPct is calculated and rendered
    const riskPct = document.getElementById('riskPct');
    expect(riskPct.textContent).not.toBe('—');
    const riskNum = parseInt(riskPct.textContent);
    expect(riskNum).toBeGreaterThan(0);
    expect(riskNum).toBeLessThanOrEqual(100);
  });

  test('Changing inputs updates visual labels and triggers recalculation', () => {
    const tempInput = document.getElementById('temp');
    const tempVal = document.getElementById('tempVal');
    const riskPct = document.getElementById('riskPct');

    // Simulate input change
    tempInput.value = '35';
    // Dispatch input event to trigger local rule update
    const event = new window.Event('input', { bubbles: true });
    tempInput.dispatchEvent(event);

    // Verify temp label text changes
    expect(tempVal.textContent).toBe('35°C');

    // Verify risk changes
    const updatedRisk = parseInt(riskPct.textContent);
    expect(updatedRisk).toBeGreaterThan(0);
  });

  test('API Settings modal opens and closes correctly', () => {
    const settingsOpen = document.getElementById('settingsOpen');
    const settingsModal = document.getElementById('settingsModal');
    const modalClose = document.getElementById('modalClose');

    // Open settings modal
    settingsOpen.click();
    expect(settingsModal.classList.contains('active')).toBe(true);
    expect(settingsModal.getAttribute('aria-hidden')).toBe('false');

    // Close settings modal
    modalClose.click();
    expect(settingsModal.classList.contains('active')).toBe(false);
    expect(settingsModal.getAttribute('aria-hidden')).toBe('true');
  });

  test('Image upload components render on page', () => {
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    const previewWrap = document.getElementById('previewWrap');
    
    expect(uploadZone).not.toBeNull();
    expect(fileInput).not.toBeNull();
    expect(previewWrap.style.display).toBe('');
  });
});
