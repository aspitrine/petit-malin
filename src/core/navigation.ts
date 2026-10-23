import { router, type Href } from 'expo-router';

/** Goes back, or to `fallback` when the screen was opened directly (deep link, web reload). */
export function goBack(fallback: Href): void {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
