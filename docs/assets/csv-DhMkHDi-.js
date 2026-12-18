function e(e,t){let n=t===`tr`?`;`:`,`,r=e=>{let t=e==null?``:String(e);return/[";,\n\r]/.test(t)?`"${t.replace(/"/g,`""`)}"`:t};return`﻿`+e.map(e=>e.map(r).join(n)).join(`\r
`)}export{e as t};