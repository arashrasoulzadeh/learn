import {defineConfig} from '@playwright/test';
import base from './playwright.config';
export default defineConfig({...base,testDir:'./qa',testMatch:'readability.spec.ts',fullyParallel:true,workers:2,timeout:300_000});
