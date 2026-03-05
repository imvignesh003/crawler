import fs from 'fs';

export default class InferenceEngine {
    constructor(modelPath) {
        this.modelPath = modelPath;
        this.model = null;
    }

    load() {
        try {
            const data = fs.readFileSync(this.modelPath, 'utf8');
            this.model = JSON.parse(data);
            console.log(`[ML] Model loaded from ${this.modelPath}`);
            return true;
        } catch (error) {
            console.error(`[ML] Failed to load model: ${error.message}`);
            return false;
        }
    }

    predict(input) {
        if (!this.model) throw new Error('Model not loaded');
        if (input.length !== 37) throw new Error(`Input size mismatch: expected 37, got ${input.length}`);

        let x = input;

        x = this.dense(x, this.model.weights[0].weights, this.model.weights[0].bias);
        x = this.relu(x);

        x = this.batchNorm(x, this.model.weights[1].weights, this.model.weights[1].bias);

        x = this.dense(x, this.model.weights[2].weights, this.model.weights[2].bias);
        x = this.relu(x);

        x = this.batchNorm(x, this.model.weights[3].weights, this.model.weights[3].bias);

        x = this.dense(x, this.model.weights[4].weights, this.model.weights[4].bias);
        x = this.relu(x);

        x = this.dense(x, this.model.weights[5].weights, this.model.weights[5].bias);
        return this.sigmoid(x[0]);
    }

    dense(input, weights, bias) {
        const outputSize = weights[0].length;
        const output = new Array(outputSize).fill(0);

        for (let j = 0; j < outputSize; j++) {
            let sum = bias[j];
            for (let i = 0; i < input.length; i++) {
                sum += input[i] * weights[i][j];
            }
            output[j] = sum;
        }
        return output;
    }

    batchNorm(input, scale, offset) {
        return input.map((val, i) => val * scale[i] + offset[i]);
    }

    relu(input) {
        return input.map(val => Math.max(0, val));
    }

    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }
}
