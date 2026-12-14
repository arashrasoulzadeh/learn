import {defineConfig} from '@playwright/test';
import base from './playwright.config';
export default defineConfig({...base,testDir:'./qa',testMatch:'readability.spec.ts',workers:2,timeout:300_000});
