import { definePreview } from '@storybook/react-vite';
import { addons } from 'storybook/preview-api';
// Brand webfonts referenced by the `--font-sans` / `--font-mono` tokens.
import '@fontsource-variable/geist/index.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '../registry/nebari/globals.css';
import './preview.css';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { syncPreviewTheme } from './theme';

syncPreviewTheme(addons.getChannel());

export default definePreview({
  // Enables an autodocs page (with the "Show code" source snippet) for every
  // component, generated from its stories.
  tags: ['autodocs'],
  // This custom toolbar remains the single theme control for both Storybook
  // contexts: the preview channel themes the iframe while manager.ts observes
  // the same global to theme the application chrome.
  globalTypes: {
    theme: {
      description: 'Global theme for components',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  parameters: {
    // Autodocs already shows each story's source under "Show code", so hide
    // Storybook 11's separate Code panel rather than show the snippet twice.
    docs: { codePanel: false },
    // Run axe in the Vitest addon's browser tests and fail the run on any
    // violation (the interactive a11y panel still reports them in the UI).
    a11y: { test: 'error' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  addons: [addonDocs(), addonA11y()],
});
