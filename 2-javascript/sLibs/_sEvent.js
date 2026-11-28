export const sEvent = {
    events: {},

    _type: {
        click: 'click',
        change: 'change',
        input: 'input',
    },

    add(name, method) {
        if (!this.events[name]) {
            this.events[name] = [];
        }

        if (!this.events[name].includes(method)) {
            this.events[name].push(method);
        }
    },

    remove(name, method) {
        if (!this.events[name]) return;

        this.events[name] =
            this.events[name].filter(m => m !== method);
    },

    clear(name) {
        if (!name) {
            this.events = {};
            return;
        }

        delete this.events[name];
    },

    _start(name, data) {
        if (!this.events[name]) return;

        this.events[name].forEach(m => {
            try {
                m(data);
            } catch (e) {
                console.error(e);
            }
        });
    },

    async startAsync(name, data) {
        if (!this.events[name]) return;

        await Promise.allSettled(
            this.events[name].map(m =>
                Promise.resolve(m(data))
            )
        );
    },
    click(el, name, data) {
        el.addEventListener(this._type.click, e => {
            this._start(
                name,
                typeof data === 'function'
                    ? data(e)
                    : data
            );
        });
    },
    change(el, name, data) {
        el.addEventListener(this._type.change, e => {
            this._start(
                name,
                typeof data === 'function'
                    ? data(e)
                    : data
            );
        });
    },
    input(el, name, data) {
        el.addEventListener(this._type.input, e => {
            this._start(
                name,
                typeof data === 'function'
                    ? data(e)
                    : data
            );
        });
    },
};