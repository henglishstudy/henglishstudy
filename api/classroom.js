import { handleClassroom } from '../server/classroom-bridge.mjs';
// Same protocol as the existing Worker. No credentials are embedded in the public build.
export default {
  fetch(request) {
    return handleClassroom(request, {
      GAS_EXEC_URL: process.env.GAS_EXEC_URL,
      HENGLISH_PROXY_SECRET: process.env.HENGLISH_PROXY_SECRET,
      ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS
    });
  }
};
