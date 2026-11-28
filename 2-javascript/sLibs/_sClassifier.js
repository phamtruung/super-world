export const sClassifier = {
    _numbers(arr = []) {
        return arr
            .map(Number)
            .filter(Number.isFinite);    
    },
    min(arr = []) {
        const nums = this._numbers(arr);
        return nums.length
            ? Math.min(...nums)
            : 0;
    },
    max(arr = []) {
        const nums = this._numbers(arr);
        return nums.length
            ? Math.max(...nums)
            : 0;
    },
    linear(values = [], levels = 9) {
        const min = this.min(values);
        const max = this.max(values);
        if (levels <= 0) {
            return [];
        }
        if (levels === 1) {
            return [min];
        }
        const step =
            (max - min) / (levels - 1);
        return Array.from(
            { length: levels },
            (_, i) => min + step * i
        );
    },
    logarithmic(values = [], levels = 9) {
        let min = this.min(values);
        const max = this.max(values);
        if (levels <= 0) {
            return [];
        }
        min = Math.max(min, 0.000001);
        if (levels === 1) {
            return [min];
        }
        const result = [];
        for (let i = 0; i < levels; i++) {

            result.push(
                min * Math.pow(
                    max / min,
                    i / (levels - 1)
                )
            );

        }
        return result;
    },
    quantile(values = [], levels = 9) {
        let nums = values
            .map(Number)
            .filter(Number.isFinite)
            .sort((a, b) => a - b);
        nums = [... new Set(nums)];

        if (!nums.length) {
            return [];
        }
        if (levels <= 0) {
            return [];
        }
        if (levels === 1) {
            return [nums[0]];
        }
        const thresholds = [];
        for (let i = 0; i < levels; i++) {
            const index = Math.floor(
                i * (nums.length - 1) /
                (levels - 1)
            );
            thresholds.push(
                nums[index]
            );
        }
        return [...new Set(thresholds)];
    }
};