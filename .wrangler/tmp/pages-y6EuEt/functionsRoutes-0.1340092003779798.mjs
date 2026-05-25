import { onRequestOptions as __api_auth_js_onRequestOptions } from "/app/functions/api/auth.js"
import { onRequestPost as __api_auth_js_onRequestPost } from "/app/functions/api/auth.js"
import { onRequestGet as __api_forecast_js_onRequestGet } from "/app/functions/api/forecast.js"
import { onRequestOptions as __api_forecast_js_onRequestOptions } from "/app/functions/api/forecast.js"
import { onRequestPut as __api_forecast_js_onRequestPut } from "/app/functions/api/forecast.js"
import { onRequestOptions as __api_verify_js_onRequestOptions } from "/app/functions/api/verify.js"
import { onRequestPost as __api_verify_js_onRequestPost } from "/app/functions/api/verify.js"

export const routes = [
    {
      routePath: "/api/auth",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_auth_js_onRequestOptions],
    },
  {
      routePath: "/api/auth",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_auth_js_onRequestPost],
    },
  {
      routePath: "/api/forecast",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_forecast_js_onRequestGet],
    },
  {
      routePath: "/api/forecast",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_forecast_js_onRequestOptions],
    },
  {
      routePath: "/api/forecast",
      mountPath: "/api",
      method: "PUT",
      middlewares: [],
      modules: [__api_forecast_js_onRequestPut],
    },
  {
      routePath: "/api/verify",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_verify_js_onRequestOptions],
    },
  {
      routePath: "/api/verify",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_verify_js_onRequestPost],
    },
  ]