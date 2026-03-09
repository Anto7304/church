import express from 'express';
import { Router } from 'express';
import { healthChecker, rootApi } from '../controlers/health.controller.js';

export const serverRouter =  Router();

serverRouter.get('/health',healthChecker);
serverRouter.get('',rootApi);

