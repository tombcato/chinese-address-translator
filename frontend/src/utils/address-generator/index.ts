import level3DataRaw from './data/level3.json';
// Vite automatically injects the text content array when using ?raw
import level4Raw from './data/level4.txt?raw';

const level3Data = level3DataRaw as any[];

function getRandom<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

const checkSub = function (dict: any) {
    return dict.regionEntitys && dict.regionEntitys instanceof Array && dict.regionEntitys.length > 0;
};

// 解析 Level4 行数据 (按回车切割并按逗号切割)
const level4Rows = level4Raw.split('\n').filter(Boolean).map((row: string) => row.split(','));

export function generateLevel3(): { region: string; code: string } {
    const dict = level3Data.filter(i => checkSub(i));
    const province: any = getRandom(dict);
    const city: any = getRandom(province.regionEntitys);
    if (!city.regionEntitys) {
        return generateLevel3(); // 如果没有三级区域，则重新迭代
    }
    const region: any = getRandom(city.regionEntitys);
    return {
        region: province.region + city.region + region.region,
        code: region.code
    };
}

export function generateLevel4(): { region: string; code: string } {
    const city = generateLevel3();
    const subs = level4Rows.filter(l => l[0] && l[0].startsWith(city.code));
    const sub = getRandom(subs);
    if (!sub) {
        return generateLevel4(); // 如果找不到符合条件的，则重新迭代
    }
    return {
        region: city.region + sub[1],
        code: sub[0].toString(),
    };
}

export function fabricateFullAddress(hasCode = false): any {
    const street = generateLevel4();
    const buildNo = String(Math.floor(Math.random() * 1400) + 1).padStart(3, '0'); // 001 - 1400
    const room = String(Math.floor(Math.random() * 8) + 1) + '0' + String(Math.floor(Math.random() * 9)); // 101 - 909

    const address = `${street.region}${buildNo}号${room}室`;

    if (!hasCode) {
        return address;
    } else {
        return {
            region: address,
            code: street.code
        };
    }
}
