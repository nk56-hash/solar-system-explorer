import {defineConfig} from 'vite';
export default defineConfig({root:'src',base:'./',build:{outDir:'../site',emptyOutDir:true,modulePreload:false}});
