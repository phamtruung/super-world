export const sRead = {
    async json(file) {
        const response =
            await fetch(file);

        return await response.json();
    },
    async _csv(file) {
        const response = await fetch(file);
        return (await response.text())
            .trim()
            .split(/\r?\n/);
    },
    async csv1Header(file) {
        const lines = await this._csv(file);
        if (lines.length < 2) return [];

        const headers = lines[0]
            .split(',')
            .map(x => x.trim());

        return lines.slice(1).map(line => {
            const values = line
                .split(',')
                .map(x => x.trim());

            const obj = {};

            headers.forEach((header, index) => {
                obj[header] = values[index] ?? '';
            });

            return obj;
        });
    },
    async csv3Header(file) {
        const lines = await this._csv(file);
        if (lines.length < 4) return [];

        const groups = lines[0].split(',').map(x => x.trim());
        const properties = lines[1].split(',').map(x => x.trim());
        const units = lines[2].split(',').map(x => x.trim());

        return lines.slice(3).map(line => {
            const values = line
                .split(',')
                .map(x => x.trim());

            const obj = {};

            for (let i = 0; i < properties.length; i++) {
                const property = properties[i];
                if (!property) continue;

                const group = groups[i] || 'Default';

                if (!obj[group]) obj[group] = {};

                obj[group][property] = {
                    value: values[i] ?? '',
                    unit: units[i] || ''
                };
            }

            return obj;
        });
    }

};
