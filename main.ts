import {createApp,nextTick} from "vue"
import {createI18n} from "vue-i18n"
import {sdk,context} from "./host"
import Game from "./src/Game.vue"
import "./style.css"
const messages=Object.fromEntries(Object.entries(import.meta.glob("./locales/*/messages.json",{eager:true,import:"default"})).map(([path,m])=>[path.split("/")[2],m]))
const i18n=createI18n({legacy:false,locale:context.locale,fallbackLocale:"zh",messages})
sdk.context.onLocaleChange(code=>i18n.global.locale.value=code)
const root=document.getElementById("game")!
sdk.lifecycle.onPause(()=>{root.inert=true;window.dispatchEvent(new Event("mgs-pause"));document.dispatchEvent(new Event("visibilitychange"))})
sdk.lifecycle.onResume(()=>{root.inert=false})
const app=createApp(Game)
app.config.errorHandler=()=>void sdk.lifecycle.reportError()
window.addEventListener("error",()=>void sdk.lifecycle.reportError())
app.use(i18n).mount(root)
await nextTick()
await sdk.lifecycle.ready()
window.addEventListener("pagehide",()=>{app.unmount();sdk.dispose()},{once:true})
