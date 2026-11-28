export const sObject = {
    compareObj(obj1, obj2) {
        const keys1 = Object.keys(obj1);
        const keys2 = Object.keys(obj2);
        return (
            keys1.length === keys2.length &&
            keys1.every(key => keys2.includes(key))
        );
    },

    sortByKey(obj) {
        return Object.fromEntries(
            Object.entries(obj)
                .sort(([a], [b]) => a.localeCompare(b))
        );
    },
    get(obj, strPath) {
        return strPath
            .split('.')
            .reduce(
                (o, key) => o?.[key],
                obj
            );
    },
    getByListPath(obj, listPath) {
        return listPath.reduce(
            (o, key) => o?.[key],
            obj
        );
    },
    findObj(obj = {}, strPath, value) {
        return Object.values(obj)
            .find(item =>
                this.get(item, strPath) === value
            );
    },
    filterObj(obj = {}, strPath, value) {
        return Object.values(obj)
            .filter(item => {
                const currentValue = this.get(item, strPath);

                return String(currentValue)
                    .toLowerCase()
                    .includes(String(value).toLowerCase());
            });
    },
    extractList(obj = {}, strPath) {
        return Object.values(obj)
            .map(item =>
                this.get(item, strPath)
            )
            .filter(value =>
                value !== undefined
            )
            .sort((a, b) => {
                if (typeof a === 'number' &&
                    typeof b === 'number') {
                    return a - b;
                }

                return String(a)
                    .localeCompare(String(b));
            });
    },
    extractObject(obj = {}, strPathKey, strPathValue) {
        const result = Object.values(obj)
            .reduce((result, item) => {
                const key =
                    this.get(item, strPathKey);
                const value =
                    this.get(item, strPathValue);
                if (key !== undefined) {
                    result[key] = value;
                }
                return result;
            }, {});
        return this.sortByKey(result);
    },
    reverse(obj = {}) {
        const result = Object.entries(obj)
            .reduce((result, [key, value]) => {
                if (!result[value]) {
                    result[value] = [];
                }
                result[value].push(key);
                return result;
            }, {});
        Object.values(result)
            .forEach(list => list.sort());
        return this.sortByKey(result);
    },
    classify(obj = {}, values = []) {
        values = [...values].sort((a, b) => a - b);

        const result = Object.fromEntries(
            values.map(v => [v, []])
        );

        Object.entries(obj).forEach(([key, value]) => {
            value = Number(value);

            let target = null;

            for (const v of values) {
                if (value >= v) {
                    target = v;
                } else {
                    break;
                }
            }

            if (target !== null) {
                result[target].push(key);
            }
        });
        // sort từng bucket theo value tăng dần
        Object.keys(result).forEach(group => {
            result[group].sort(
                (a, b) => Number(obj[a]) - Number(obj[b])
            );
        });
        return result;
    }
}