const CHAR = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
const base = CHAR.length

// convert a non negative number into a base62 string.
const encode = (num) => {
    let value = Number(num)
    if (!Number.isFinite(value) || value < 0) {
        throw new Error('encode expects a non-negative finite number')
    }

    let str = ''
    while (value > 0) {
        str = CHAR[value % base] + str
        value = Math.floor(value / base)
    }

    return str || CHAR[0]
}

// convert the base62 string back into the original number.
const decode = (str) => {
    if (typeof str !== 'string' || str.length === 0) {
        throw new Error('decode expects a non-empty string')
    }

    let num = 0
    for (let i = 0; i < str.length; i++) {
        const index = CHAR.indexOf(str[i])
        if (index === -1) {
            throw new Error('decode received an invalid character')
        }
        num = num * base + index
    }

    return num
}

module.exports = { encode, decode }
