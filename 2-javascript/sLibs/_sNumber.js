export const sNumber = {
    _numbers(arr = []) {
        return arr
            .map(Number)
            .filter(Number.isFinite);    
    },
    isNumber(value) {
        return Number.isFinite(Number(value));
    },
    sum(arr = []) {
        return this._numbers(arr)
            .reduce((a, b) => a + b, 0);
    },
    average(arr = []) {
        const nums = this._numbers(arr);
        return nums.length
            ? this.sum(nums) / nums.length
            : 0;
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
    median(arr = []) {
        const nums = this._numbers(arr)
            .sort((a, b) => a - b);

        if (!nums.length) return 0;
        const mid = Math.floor(nums.length / 2);
        return nums.length % 2
            ? nums[mid]
            : (nums[mid - 1] + nums[mid]) / 2;
    },
    roundTo(value, decimals = 2) {
        if (!this.isNumber(value)) return 0;

        const factor = 10 ** decimals;

        return Math.round(Number(value) * factor) / factor;
    },
    roundByMagnitude(value) {
        if (!this.isNumber(value)) return 0;

        value = Number(value);

        if (value <= 1) return Math.round(value);

        const step = 10 ** Math.floor(Math.log10(value));

        return Math.round(value / step) * step;
    },
    percentage(part, total, decimals = 2) {
        if (!this.isNumber(part) ||
            !this.isNumber(total) ||
            Number(total) === 0) {
            return 0;
        }
        return this.roundTo(
            Number(part) / Number(total) * 100,
            decimals
        );
    },
    clamp(value, min, max) {
        return !this.isNumber(value)
            ? min
            : Math.min(
                Math.max(Number(value), min),
                max
            );
    },
    format(value, decimals = 2, locale = 'vi-VN') {
        return !this.isNumber(value)
            ? value
            : new Intl.NumberFormat(locale)
                .format(this.roundTo(value, decimals));
    }
};