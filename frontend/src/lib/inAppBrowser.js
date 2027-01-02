// Google refuses sign-in inside the browsers built into apps such as Instagram and Facebook.
export const isInAppBrowser = (ua) => /Instagram|FBAN|FBAV|FB_IAB|Line\/|; wv\)/.test(ua || '');
