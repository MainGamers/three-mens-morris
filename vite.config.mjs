import {defineConfig} from "vite"
import vue from "@vitejs/plugin-vue"
import tailwind from "tailwindcss"
import {resolve} from "node:path"
export default defineConfig({
 base:"./",plugins:[vue()],build:{target:"esnext",assetsInlineLimit:0},
 define:{"import.meta.env.VITE_MGS_PACK":"true","import.meta.client":"true","import.meta.server":"false"},
 resolve:{alias:{"#imports":resolve("host.ts"),"~":resolve("ui")}},
 css:{postcss:{plugins:[tailwind({content:["./src/**/*.{ts,vue}","./ui/**/*.vue"],darkMode:"class"})]}}
})
