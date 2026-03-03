const CHAR = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/='; // Base62, A-Z, a-z, 0-9, +, /, =.
const base = CHAR.length;

// encoding a DB integer ID to a string

export const encode = (num) => {
    let str = "";
    while (num > 0) {
        str += CHAR[num % base]
        num = Math.floor(num / base); 
    }
    return str || CHAR[0]; // Return 'A' for 0, as a special case when the input is 0.
}

// decoding a string back to a DB integer ID

export const decode = (str) => {
    let num = 0;
    for (let i = 0; i < str.length; i++) {
        num = num * base + CHAR.indexOf(str[i]); // Multiply the current number by the base and add the index of the current character. 
    }
    return num;
}