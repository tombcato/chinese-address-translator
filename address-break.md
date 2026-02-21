# Address Line 1 / Line 2 填写标准来源

## 📋 核心标准制定机构

Address Line 1/2 的标准主要由以下机构制定：

---

## 1️⃣ 美国邮政 USPS - Publication 28

Publication 28 是美国邮政服务与邮寄行业联合制定的标准，旨在"enhances the processing and delivery of mail, reduces undeliverable-as-addressed mail, and provides mutual cost reduction opportunities through improved efficiency"。

该标准"includes the uniform methods for matching addresses with the information in Address Information System (AIS) products and formats for outputting addresses on mailpieces. This document describes both standardized address formats and content"。

### 关键规则

USPS 规定："If you can't fit the suite or apartment number on the same line as the delivery address, put it on the line ABOVE the delivery address, NOT on the line below."

如果将公寓号放在第二行，"it will be considered a non-USPS Address or non-standard address that does not match any known address in the USPS delivery point database, making any mail or package not deliverable."

**官方文档**：https://pe.usps.com/text/pub28/welcome.htm

---

## 2️⃣ 万国邮政联盟 UPU - S42 标准

UPU 开发了两个地址标准：S42 和 S53。"Standard S42: International postal address components and templates"提供国家特定的地址模板。

S42 国际地址标准"comprises of a generic list of address elements (used in all UPU member countries) and country-specific templates that tell users how to transform address elements into an accurately formatted address."

"a country defining its S42 template provides precise information about its address elements and formats."

**官方网站**：https://www.upu.int/en/Postal-Solutions/Programmes-Services/Addressing-Solutions

---

## 3️⃣ ISO 19160 国际标准

ISO 19160-4:2017 定义了三个层级的邮政地址组件：
- "elements, such as organization name or postcode, which have well-defined conceptual meaning"
- "constructs, such as organization identification, which group elements into units form a logical portion of a postal address"
- "segments, such as addressee specification, which group-related postal address constructs"

"ISO 19160-4 defines key terms for postal addressing, postal address components and constraints on their use. ISO 19160-4 is also published as UPU S42 by the Universal Postal Union."

ISO 19160 系列标准包括多个部分："ISO 19160-1:2015, Addressing – Part 1: Conceptual model, defines a conceptual model for address information (address model), together with the terms and definitions that describe the concepts in the model."

---

## 📊 各标准对比

| 标准 | 制定机构 | 适用范围 | 核心内容 |
|------|---------|---------|---------|
| **Publication 28** | USPS（美国邮政） | 美国境内 | 详细的地址格式、缩写规范、Secondary Unit 规则 |
| **UPU S42** | 万国邮政联盟 | 192个成员国 | 通用地址元素 + 各国模板 |
| **ISO 19160** | ISO/TC 211 | 国际通用 | 概念模型、数据质量、交换格式 |
| **各国邮政标准** | 各国邮政机构 | 本国 | 本地化规则 |

---

## 📝 Address Line 1/2 标准定义

### 通用规则

根据万国邮政联盟的国际标准，地址格式建议为：
"Address Line 1: [Street Number] [Street Name] [Street Type] [Building Name (if any)]
Address Line 2: [Apartment/Suite/...]"

"Address Line 1 is the main part of an address and typically includes the primary information needed for locating a place. This line often contains the house number, street number, street name and street suffix."

"Address line 2 captures additional address data that doesn't fit the first line, such as apartment numbers, suite designations, or other specific location details."

信件地址格式：
https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/chnEn.pdf
### 各国差异

"In the US, Address Line 2 is most commonly used for apartment, unit, or suite numbers."

"In the UK, Address Line 2 is often used for flat numbers or building identifiers, especially when multiple residences share the same street address."

"In Japan, addresses are written in reverse order compared to Western practices, and Address Line 2 might include details like building and floor numbers."

---

## ⚠️ 重要说明

**"Address Line 1/2" 并非严格的国际标准术语！**

"That's why Line 2 is always optional in their standards. Still, keeping those unit details on a separate line can improve readability for humans and parsing for software if you collect it correctly."

实际上：
- **USPS Publication 28** 使用的是 "Delivery Address Line" + "Secondary Address Unit"
- **UPU S42** 使用的是地址元素（elements）+ 模板（templates）
- **ISO 19160** 使用的是"address component"（地址组件）概念

"Address Line 1/2" 更多是**表单设计的通用约定**，而非严格的邮政标准术语。

---

## 🎯 地址翻译项目建议

对于中国地址翻译成英文，建议参考：

| 字段 | 内容 | 示例 |
|------|------|------|
| **Address Line 1** | 门牌号 + 街道名 | No. 969 Wenyi West Road |
| **Address Line 2** | 楼栋/楼层/房间/园区 | Rm 302, 3F, Bldg 5, Alibaba Xixi Park |
| **City** | 城市 | Hangzhou |
| **State/Province** | 省份 | Zhejiang |
| **Postal Code** | 邮编 | 311100 |
| **Country** | 国家 | China |

**参考文档**：
- USPS Pub 28: https://pe.usps.com/text/pub28/welcome.htm
- UPU S42: https://www.upu.int/en/Postal-Solutions/Programmes-Services/Addressing-Solutions
- ISO 19160: https://www.iso.org/standard/83470.html