import * as FileSystem from 'expo-file-system/legacy';

export const decode = (base64: string): ArrayBuffer => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
};

export const readFileAsArrayBuffer = async (uri: string): Promise<ArrayBuffer> => {
    const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
    });

    // Create a buffer from base64
    // If window.atob is not available (some RN environments), we need a polyfill or manual decode.
    // Expo usually polyfills window.atob.

    return decode(base64);
};
