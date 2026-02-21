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

// 核心业务：带有 3 秒超时限制的高级外部仿真接口调用
export async function fetchRealisticAddress(): Promise<string> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    try {
        const response = await fetch("https://china.wxlnk.com/api/v1/generate/", {
            method: "POST",
            headers: {
                "accept": "application/json",
                "content-type": "application/json",
                // 为了保险，我们仍然发送这些伪装的 headers，尽管大多会被浏览器引擎替换，但是能过多送一点少一点没坏处
                "accept-language": "zh-CN,zh;q=0.9",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "cross-site",
            },
            body: JSON.stringify({
                count: 1,
                nameLength: "random",
                addressMode: "random",
                selectedProvinces: ["11", "12", "13", "14", "15", "21", "22", "23", "31", "32", "33", "34", "35", "36", "37", "41", "42", "43", "44", "45", "46", "50", "51", "52", "53", "54", "61", "62", "63", "64", "65"],
                specificProvince: "",
                specificCity: "",
                specificArea: "",
                specificStreet: "",
                addressLevel: "random",
                useRealDataSimulation: true
            }),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`External API Error: ${response.status}`);
        }

        const data = await response.json();
        if (data && data.code === 200 && data.data && data.data.length > 0) {
            // 提取结构中的地址全称 
            return data.data[0].address || fabricateFullAddress(false);
        } else {
            throw new Error("Invalid response structure from external API");
        }
    } catch (error) {
        clearTimeout(timeoutId);
        console.warn('高清晰外部仿真地址抓取失败，自动无缝降级为本地核心词典拼凑！', error);
        // 静默降级，触发咱们原有的高可用逻辑方案
        return fabricateFullAddress(false);
    }
}
