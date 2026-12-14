// Typed loosely on purpose: each app has its own copy of vite, whose Plugin type this file must not pin.
declare function devNoAuth(options?: { mocks?: string }): any;
export default devNoAuth;
