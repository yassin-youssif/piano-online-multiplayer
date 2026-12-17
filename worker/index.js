import { DurableObject } from "cloudflare:workers";

export class MyDurableObject extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env)
    }

    async fetch(request) {
        const upgradeHeader = request.headers.get("Upgrade");

        if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
        return new Response("Expected a WebSocket connection", { status: 426 });
        }

        const pair = new WebSocketPair();
        const [client, server] = Object.values(pair);

        this.ctx.acceptWebSocket(server);

        return new Response(null, {
        status: 101,
        webSocket: client,
        });
    }


    async webSocketMessage(sender, message) {
        // Sends the message to all clients except the client sending the data
        for (const socket of this.ctx.getWebSockets()) {
        if (socket !== sender) {
            socket.send(message);
        }
        }
    }

}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === "/ws") {
            const room = url.searchParams.get("room") || "lobby";
            const stub = env.MY_DURABLE_OBJECT.getByName(room);
            return stub.fetch(request);
        }

        return new Response(null, { status: 404 });
    },
};