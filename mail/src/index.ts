import { MailLedger } from "./ledger";
import { route } from "./handlers";

export { MailLedger };

export default {
  async fetch(request, env) {
    return route(request, env);
  },
} satisfies ExportedHandler<Env>;
