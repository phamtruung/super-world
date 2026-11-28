export const sTime = {
    toDate(value) {
        return value instanceof Date ? new Date(value) : new Date(value);
    },
    pad(value) {
        return String(value).padStart(2, "0");
    },
    dateToString(date) {
        const d = this.toDate(date);
        return `${d.getFullYear()}-${this.pad(d.getMonth() + 1)}-${this.pad(d.getDate())}`;
    },
    datetimeToString(datetime) {
        if (!datetime) return "";

        const d = this.toDate(datetime);

        return `${this.dateToString(d)}T${this.pad(d.getHours())}:${this.pad(d.getMinutes())}`;
    },
    dateToStringMonth(date) {
        const d = this.toDate(date);
        return `${d.getFullYear()}-${this.pad(d.getMonth() + 1)}`;
    },
    compareDate(date1, date2) {
        return this.dateToString(date1) === this.dateToString(date2);
    },
    plusOneDay(date) {
        const d = this.toDate(date);
        d.setDate(d.getDate() + 1);
        return this.dateToString(d);
    },
    getISOWeek(date) {
        const d = this.toDate(date);
        d.setHours(0, 0, 0, 0);
        const day = d.getDay() || 7;
        d.setDate(d.getDate() + 4 - day);
        const yearStart = new Date(d.getFullYear(), 0, 1);
        const week = Math.ceil(
            (((d - yearStart) / 86400000) + 1) / 7
        );
        return `${d.getFullYear()}-W${this.pad(week)}`;
    },
    getDatesInMonth(year, month) {
        const first = new Date(year, month, 1);
        const last = new Date(year, month + 1, 0);

        const dates = [];

        for (
            let d = new Date(first);
            d <= last;
            d.setDate(d.getDate() + 1)
        ) {
            dates.push(this.dateToString(d));
        }

        return dates;
    },
    getWeeksInMonth(year, month) {
        return [...new Set(
            this.getDatesInMonth(year, month)
                .map(date => this.getISOWeek(date))
        )];
    },
    getDaysOfWeek(weekString) {
        const [yearStr, weekStr] = weekString.split("-W");
        const year = Number(yearStr);
        const week = Number(weekStr);
        const jan4 = new Date(year, 0, 4);
        const day = jan4.getDay() || 7;
        const monday = new Date(jan4);
        monday.setDate(jan4.getDate() - day + 1 + (week - 1) * 7);
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            return this.dateToString(d);
        });
    }
}