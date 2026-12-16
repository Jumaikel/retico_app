/**
 * En producción los registros de depuración no deben llegar al logcat del
 * dispositivo. console.warn y console.error se conservan para diagnóstico.
 */
if (!__DEV__) {
  const noop = () => {};
  console.log = noop;
  console.info = noop;
  console.debug = noop;
}

export {};
