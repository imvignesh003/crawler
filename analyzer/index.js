import TraceConsumer from './src/analyzer/TraceConsumer.js';
import config from './config.js';

async function main() {
    console.log(' [ANALYZER-HUB] Starting standalone Analyzer Hub...');
    console.log(` [ANALYZER-HUB] Configuration: Port=${config.websocket.port}, ML_Service=${config.mlService.url}`);

    const hub = new TraceConsumer(config.websocket.port);

    try {
        const port = await hub.start();
        console.log(` [ANALYZER-HUB] Success: Hub is listening on ws://0.0.0.0:${port}`);

        // Handle termination
        process.on('SIGINT', () => {
            console.log('\n [ANALYZER-HUB] Shutting down...');
            hub.stop();
            process.exit(0);
        });

        process.on('SIGTERM', () => {
            console.log('\n [ANALYZER-HUB] Terminated, cleaning up...');
            hub.stop();
            process.exit(0);
        });

    } catch (err) {
        console.error(' [ANALYZER-HUB] Fatal error starting hub:', err);
        process.exit(1);
    }
}

main();
