/*
 * 疫苗配置说明（修改本文件即可调整疫苗数据，无需改动代码）
 *
 * id            唯一标识，不能重复
 * name          疫苗名称
 * dose          当前是第几剂
 * totalDoses    该疫苗总剂次数
 * category      free = 免费（免疫规划）  paid = 自费（非免疫规划）
 * origin        厂家来源（按品类判断国内是否有进口产品）：
 *               domestic = 国产（国内只有国产产品）
 *               imported = 进口（国内只有进口产品）
 *               optional = 国产/进口（国产与进口都有）
 * brands        常见厂家示例，仅作参考，实际以门诊现有产品为准
 * minAgeMonths  最早接种月龄（出生当天为 0）
 * minAgeDays    在月龄基础上额外增加的天数（例如 6 周龄 = 0 个月 + 42 天）
 * maxAgeMonths  建议最晚接种月龄；填 null 表示没有最晚限制
 * maxAgeDays    在月龄基础上额外增加的天数
 * catchUpUntilMonths  超过建议时间后仍可补种的最晚月龄；不填表示可以补种、需咨询门诊；
 *                     填写后一旦超过该月龄，该剂次即视为「已不可补种」
 * catchUpUntilDays    在月龄基础上额外增加的天数（例如轮状疫苗按周龄计算）
 * note          备注说明
 *
 * 新增地区：在 regions 里复制一份 CN，改掉 key 和 name，页面会自动出现该地区选项。
 */
window.VACCINE_CONFIG = {
  defaultRegion: "CN",
  regions: {
    CN: {
      name: "中国内地",
      dataVersion: "国家免疫规划（2021 年版程序 + 2024–2025 年调整）",
      note: "依据《国家免疫规划疫苗儿童免疫程序及说明（2021 年版）》及后续调整（2024 年百白破 6 周岁加强、2025 年 HPV 纳入）和常见自费疫苗说明书整理。早产儿、低体重儿或有基础疾病的宝宝，接种时间请遵医嘱。",
      vaccines: [
        { id: "hepb-1", name: "乙肝疫苗", dose: 1, totalDoses: 3, category: "free", origin: "optional", brands: "国产：华北制药金坦（CHO 细胞）、深圳康泰（酿酒酵母）、大连汉信（汉逊酵母）、北京生物；进口：葛兰素史克 安在时（Engerix-B）", minAgeMonths: 0, minAgeDays: 0, maxAgeMonths: 0, maxAgeDays: 1, note: "出生后 24 小时内完成；母亲乙肝表面抗原阳性时，需同时注射乙肝免疫球蛋白。免疫规划剂次使用国产苗，也可自费选择进口。" },
        { id: "bcg-1", name: "卡介苗", dose: 1, totalDoses: 1, category: "free", origin: "domestic", brands: "国产：成都生物制品研究所（国内唯一生产厂家）", catchUpUntilMonths: 48, minAgeMonths: 0, minAgeDays: 0, maxAgeMonths: 3, maxAgeDays: 0, note: "出生时尽早接种；3 月龄以上接种前需先做结核菌素试验（PPD），4 周岁后一般不再接种。" },
        { id: "hepb-2", name: "乙肝疫苗", dose: 2, totalDoses: 3, category: "free", origin: "optional", brands: "国产：华北制药金坦（CHO 细胞）、深圳康泰（酿酒酵母）、大连汉信（汉逊酵母）、北京生物；进口：葛兰素史克 安在时（Engerix-B）", minAgeMonths: 1, minAgeDays: 0, maxAgeMonths: 2, maxAgeDays: 0, note: "1 月龄接种，与第 1 剂间隔不少于 28 天。" },
        { id: "ipv-1", name: "脊灰灭活疫苗（IPV）", dose: 1, totalDoses: 2, category: "free", origin: "optional", brands: "国产：北京生物、医科院生物；进口：赛诺菲巴斯德 Imovax Polio（供应有限，多数门诊为国产）", minAgeMonths: 2, minAgeDays: 0, maxAgeMonths: 3, maxAgeDays: 0, note: "2 月龄第 1 剂，肌内注射。脊灰全程共 4 剂：IPV 2 剂 + bOPV 2 剂。" },
        { id: "dtap-1", name: "百白破疫苗", dose: 1, totalDoses: 5, category: "free", origin: "domestic", brands: "国产：武汉生物、成都生物、兰州生物", minAgeMonths: 2, minAgeDays: 0, maxAgeMonths: 4, maxAgeDays: 0, note: "2 月龄第 1 剂（2026 年版新程序，含百日咳成分共 5 剂）。" },
        { id: "ipv-2", name: "脊灰灭活疫苗（IPV）", dose: 2, totalDoses: 2, category: "free", origin: "optional", brands: "国产：北京生物、医科院生物；进口：赛诺菲巴斯德 Imovax Polio（供应有限，多数门诊为国产）", minAgeMonths: 3, minAgeDays: 0, maxAgeMonths: 4, maxAgeDays: 0, note: "3 月龄第 2 剂（IPV 共 2 剂）。" },
        { id: "dtap-2", name: "百白破疫苗", dose: 2, totalDoses: 5, category: "free", origin: "domestic", brands: "国产：武汉生物、成都生物、兰州生物", minAgeMonths: 4, minAgeDays: 0, maxAgeMonths: 6, maxAgeDays: 0, note: "4 月龄第 2 剂。" },
        { id: "bopv-1", name: "脊灰减毒活疫苗（bOPV）", dose: 1, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：北京生物、医科院生物", minAgeMonths: 4, minAgeDays: 0, maxAgeMonths: 5, maxAgeDays: 0, note: "4 月龄，bOPV 第 1 剂，口服（脊灰全程第 3 剂）。" },
        { id: "dtap-3", name: "百白破疫苗", dose: 3, totalDoses: 5, category: "free", origin: "domestic", brands: "国产：武汉生物、成都生物、兰州生物", minAgeMonths: 6, minAgeDays: 0, maxAgeMonths: 8, maxAgeDays: 0, note: "6 月龄第 3 剂。" },
        { id: "hepb-3", name: "乙肝疫苗", dose: 3, totalDoses: 3, category: "free", origin: "optional", brands: "国产：华北制药金坦（CHO 细胞）、深圳康泰（酿酒酵母）、大连汉信（汉逊酵母）、北京生物；进口：葛兰素史克 安在时（Engerix-B）", minAgeMonths: 6, minAgeDays: 0, maxAgeMonths: 9, maxAgeDays: 0, note: "6 月龄第 3 剂。" },
        { id: "mena-1", name: "A 群流脑多糖疫苗", dose: 1, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：武汉生物、兰州生物", minAgeMonths: 6, minAgeDays: 0, maxAgeMonths: 9, maxAgeDays: 0, note: "6 月龄第 1 剂。可用自费 A 群 C 群结合疫苗替代，见下方自费项。" },
        { id: "mena-2", name: "A 群流脑多糖疫苗", dose: 2, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：武汉生物、兰州生物", minAgeMonths: 9, minAgeDays: 0, maxAgeMonths: 12, maxAgeDays: 0, note: "9 月龄第 2 剂，与第 1 剂间隔不少于 3 个月。" },
        { id: "mmr-1", name: "麻腮风疫苗", dose: 1, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：上海生物制品研究所（进口 MMR 目前基本停供）", minAgeMonths: 8, minAgeDays: 0, maxAgeMonths: 10, maxAgeDays: 0, note: "8 月龄第 1 剂。" },
        { id: "je-l-1", name: "乙脑减毒活疫苗", dose: 1, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：成都生物、武汉生物", minAgeMonths: 8, minAgeDays: 0, maxAgeMonths: 12, maxAgeDays: 0, note: "8 月龄第 1 剂。与自费乙脑灭活疫苗二选一。" },
        { id: "dtap-4", name: "百白破疫苗", dose: 4, totalDoses: 5, category: "free", origin: "domestic", brands: "国产：武汉生物、成都生物、兰州生物", minAgeMonths: 18, minAgeDays: 0, maxAgeMonths: 20, maxAgeDays: 0, note: "18 月龄加强 1 剂。" },
        { id: "mmr-2", name: "麻腮风疫苗", dose: 2, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：上海生物制品研究所（进口 MMR 目前基本停供）", minAgeMonths: 18, minAgeDays: 0, maxAgeMonths: 24, maxAgeDays: 0, note: "18 月龄第 2 剂。" },
        { id: "hepa-l-1", name: "甲肝减毒活疫苗", dose: 1, totalDoses: 1, category: "free", origin: "domestic", brands: "国产：长春生物、浙江普康、艾美", minAgeMonths: 18, minAgeDays: 0, maxAgeMonths: 24, maxAgeDays: 0, note: "18 月龄 1 剂。与自费甲肝灭活疫苗二选一。" },
        { id: "je-l-2", name: "乙脑减毒活疫苗", dose: 2, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：成都生物、武汉生物", minAgeMonths: 24, minAgeDays: 0, maxAgeMonths: 27, maxAgeDays: 0, note: "2 周岁第 2 剂。" },
        { id: "menac-1", name: "A 群 C 群流脑多糖疫苗", dose: 1, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：武汉生物、兰州生物、沃森", minAgeMonths: 36, minAgeDays: 0, maxAgeMonths: 42, maxAgeDays: 0, note: "3 周岁第 1 剂。可用自费 ACYW135 流脑疫苗替代。" },
        { id: "bopv-2", name: "脊灰减毒活疫苗（bOPV）", dose: 2, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：北京生物、医科院生物", minAgeMonths: 48, minAgeDays: 0, maxAgeMonths: 54, maxAgeDays: 0, note: "4 周岁，bOPV 第 2 剂，口服（脊灰全程第 4 剂）。" },
        { id: "dtap-5", name: "百白破疫苗", dose: 5, totalDoses: 5, category: "free", origin: "domestic", brands: "国产：武汉生物、成都生物、兰州生物", minAgeMonths: 72, minAgeDays: 0, maxAgeMonths: 78, maxAgeDays: 0, note: "6 周岁第 5 剂（原 6 岁白破疫苗已调整为百白破）。" },
        { id: "menac-2", name: "A 群 C 群流脑多糖疫苗", dose: 2, totalDoses: 2, category: "free", origin: "domestic", brands: "国产：武汉生物、兰州生物、沃森", minAgeMonths: 72, minAgeDays: 0, maxAgeMonths: 78, maxAgeDays: 0, note: "6 周岁第 2 剂。" },
        { id: "hpv-1", name: "HPV 疫苗（仅女孩）", dose: 1, totalDoses: 2, category: "free", origin: "optional", brands: "国产：万泰 馨可宁、沃森 沃泽惠；进口：葛兰素史克 二价、默沙东 四价/九价", catchUpUntilMonths: 168, minAgeMonths: 156, minAgeDays: 0, maxAgeMonths: 168, maxAgeDays: 0, note: "2025 年 11 月 10 日起纳入国家免疫规划，免疫规划剂次使用国产二价，具体接种年龄和剂次以当地实施政策为准。" },
        { id: "hpv-2", name: "HPV 疫苗（仅女孩）", dose: 2, totalDoses: 2, category: "free", origin: "optional", brands: "国产：万泰 馨可宁、沃森 沃泽惠；进口：葛兰素史克 二价、默沙东 四价/九价", catchUpUntilMonths: 174, minAgeMonths: 162, minAgeDays: 0, maxAgeMonths: 174, maxAgeDays: 0, note: "与第 1 剂间隔 6 个月，具体以当地政策为准。" },

        { id: "pcv13-1", name: "13 价肺炎球菌结合疫苗", dose: 1, totalDoses: 4, category: "paid", origin: "optional", brands: "国产：沃森 沃安欣、民海；进口：辉瑞 沛儿 13（Prevenar 13）", catchUpUntilMonths: 60, minAgeMonths: 0, minAgeDays: 42, maxAgeMonths: 4, maxAgeDays: 0, note: "6 周龄起可接种，通常 2 月龄开始。" },
        { id: "pcv13-2", name: "13 价肺炎球菌结合疫苗", dose: 2, totalDoses: 4, category: "paid", origin: "optional", brands: "国产：沃森 沃安欣、民海；进口：辉瑞 沛儿 13（Prevenar 13）", catchUpUntilMonths: 60, minAgeMonths: 3, minAgeDays: 0, maxAgeMonths: 6, maxAgeDays: 0, note: "与第 1 剂间隔不少于 1 个月。" },
        { id: "pcv13-3", name: "13 价肺炎球菌结合疫苗", dose: 3, totalDoses: 4, category: "paid", origin: "optional", brands: "国产：沃森 沃安欣、民海；进口：辉瑞 沛儿 13（Prevenar 13）", catchUpUntilMonths: 60, minAgeMonths: 5, minAgeDays: 0, maxAgeMonths: 9, maxAgeDays: 0, note: "基础免疫第 3 剂。" },
        { id: "pcv13-4", name: "13 价肺炎球菌结合疫苗", dose: 4, totalDoses: 4, category: "paid", origin: "optional", brands: "国产：沃森 沃安欣、民海；进口：辉瑞 沛儿 13（Prevenar 13）", catchUpUntilMonths: 60, minAgeMonths: 12, minAgeDays: 0, maxAgeMonths: 15, maxAgeDays: 0, note: "加强 1 剂。" },
        { id: "wulian-1", name: "五联疫苗（百白破-脊灰-Hib）", dose: 1, totalDoses: 4, category: "paid", origin: "imported", brands: "进口：赛诺菲巴斯德 潘太欣（Pentaxim），国内无同类国产产品", catchUpUntilMonths: 60, minAgeMonths: 2, minAgeDays: 0, maxAgeMonths: 4, maxAgeDays: 0, note: "替代免费脊灰和百白破，并含 Hib；与免费疫苗二选一，不要重复接种。" },
        { id: "wulian-2", name: "五联疫苗（百白破-脊灰-Hib）", dose: 2, totalDoses: 4, category: "paid", origin: "imported", brands: "进口：赛诺菲巴斯德 潘太欣（Pentaxim），国内无同类国产产品", catchUpUntilMonths: 60, minAgeMonths: 3, minAgeDays: 0, maxAgeMonths: 5, maxAgeDays: 0, note: "与第 1 剂间隔不少于 1 个月。" },
        { id: "wulian-3", name: "五联疫苗（百白破-脊灰-Hib）", dose: 3, totalDoses: 4, category: "paid", origin: "imported", brands: "进口：赛诺菲巴斯德 潘太欣（Pentaxim），国内无同类国产产品", catchUpUntilMonths: 60, minAgeMonths: 4, minAgeDays: 0, maxAgeMonths: 7, maxAgeDays: 0, note: "基础免疫第 3 剂。" },
        { id: "wulian-4", name: "五联疫苗（百白破-脊灰-Hib）", dose: 4, totalDoses: 4, category: "paid", origin: "imported", brands: "进口：赛诺菲巴斯德 潘太欣（Pentaxim），国内无同类国产产品", catchUpUntilMonths: 60, minAgeMonths: 18, minAgeDays: 0, maxAgeMonths: 21, maxAgeDays: 0, note: "18 月龄加强 1 剂。" },
        { id: "dtaphib-1", name: "四联疫苗（百白破-Hib）", dose: 1, totalDoses: 4, category: "paid", origin: "domestic", brands: "国产：民海生物（康泰生物子公司），国内无同类进口产品", catchUpUntilMonths: 60, minAgeMonths: 2, minAgeDays: 0, maxAgeMonths: 4, maxAgeDays: 0, note: "替代免费百白破并含 Hib，不含脊灰；与五联、免费百白破不要重复接种。" },
        { id: "dtaphib-2", name: "四联疫苗（百白破-Hib）", dose: 2, totalDoses: 4, category: "paid", origin: "domestic", brands: "国产：民海生物（康泰生物子公司），国内无同类进口产品", catchUpUntilMonths: 60, minAgeMonths: 3, minAgeDays: 0, maxAgeMonths: 5, maxAgeDays: 0, note: "与第 1 剂间隔不少于 1 个月。" },
        { id: "dtaphib-3", name: "四联疫苗（百白破-Hib）", dose: 3, totalDoses: 4, category: "paid", origin: "domestic", brands: "国产：民海生物（康泰生物子公司），国内无同类进口产品", catchUpUntilMonths: 60, minAgeMonths: 4, minAgeDays: 0, maxAgeMonths: 7, maxAgeDays: 0, note: "基础免疫第 3 剂。" },
        { id: "dtaphib-4", name: "四联疫苗（百白破-Hib）", dose: 4, totalDoses: 4, category: "paid", origin: "domestic", brands: "国产：民海生物（康泰生物子公司），国内无同类进口产品", catchUpUntilMonths: 60, minAgeMonths: 18, minAgeDays: 0, maxAgeMonths: 21, maxAgeDays: 0, note: "18 月龄加强 1 剂。" },
        { id: "hib-1", name: "Hib 疫苗（b 型流感嗜血杆菌）", dose: 1, totalDoses: 4, category: "paid", origin: "optional", brands: "国产：康泰、沃森、民海、兰州生物；进口：赛诺菲巴斯德 ActHIB（供应有限）", catchUpUntilMonths: 60, minAgeMonths: 2, minAgeDays: 0, maxAgeMonths: 4, maxAgeDays: 0, note: "若已选择五联或四联疫苗，无需再单独接种 Hib。" },
        { id: "hib-2", name: "Hib 疫苗（b 型流感嗜血杆菌）", dose: 2, totalDoses: 4, category: "paid", origin: "optional", brands: "国产：康泰、沃森、民海、兰州生物；进口：赛诺菲巴斯德 ActHIB（供应有限）", catchUpUntilMonths: 60, minAgeMonths: 3, minAgeDays: 0, maxAgeMonths: 5, maxAgeDays: 0, note: "与第 1 剂间隔不少于 1 个月。" },
        { id: "hib-3", name: "Hib 疫苗（b 型流感嗜血杆菌）", dose: 3, totalDoses: 4, category: "paid", origin: "optional", brands: "国产：康泰、沃森、民海、兰州生物；进口：赛诺菲巴斯德 ActHIB（供应有限）", catchUpUntilMonths: 60, minAgeMonths: 4, minAgeDays: 0, maxAgeMonths: 7, maxAgeDays: 0, note: "基础免疫第 3 剂。" },
        { id: "hib-4", name: "Hib 疫苗（b 型流感嗜血杆菌）", dose: 4, totalDoses: 4, category: "paid", origin: "optional", brands: "国产：康泰、沃森、民海、兰州生物；进口：赛诺菲巴斯德 ActHIB（供应有限）", catchUpUntilMonths: 60, minAgeMonths: 18, minAgeDays: 0, maxAgeMonths: 21, maxAgeDays: 0, note: "18 月龄加强 1 剂。" },
        { id: "rv5-1", name: "五价轮状病毒疫苗", dose: 1, totalDoses: 3, category: "paid", origin: "imported", brands: "进口：默沙东 乐儿德（RotaTeq），国内无同类国产五价产品", catchUpUntilDays: 84, minAgeMonths: 0, minAgeDays: 42, maxAgeMonths: 0, maxAgeDays: 84, note: "口服；首剂必须在 12 周龄（84 天）内完成，超龄后不再接种。与国产单价/三价轮状属不同产品，全程不可混用。" },
        { id: "rv5-2", name: "五价轮状病毒疫苗", dose: 2, totalDoses: 3, category: "paid", origin: "imported", brands: "进口：默沙东 乐儿德（RotaTeq），国内无同类国产五价产品", catchUpUntilDays: 140, minAgeMonths: 0, minAgeDays: 70, maxAgeMonths: 0, maxAgeDays: 140, note: "与上一剂间隔 4–10 周，须在 20 周龄内完成。" },
        { id: "rv5-3", name: "五价轮状病毒疫苗", dose: 3, totalDoses: 3, category: "paid", origin: "imported", brands: "进口：默沙东 乐儿德（RotaTeq），国内无同类国产五价产品", catchUpUntilDays: 224, minAgeMonths: 0, minAgeDays: 98, maxAgeMonths: 0, maxAgeDays: 224, note: "3 剂须在 32 周龄（224 天）内全部完成，超龄后不再接种。" },
        { id: "rv1-1", name: "单价轮状病毒疫苗（国产）", dose: 1, totalDoses: 3, category: "paid", origin: "domestic", brands: "国产：兰州生物 罗特威（口服轮状病毒活疫苗 LLR 株）", catchUpUntilMonths: 36, minAgeMonths: 2, minAgeDays: 0, maxAgeMonths: 4, maxAgeDays: 0, note: "2 月龄起每年口服 1 剂，共 3 剂，最晚 3 岁。与五价轮状全程不可混用。" },
        { id: "rv1-2", name: "单价轮状病毒疫苗（国产）", dose: 2, totalDoses: 3, category: "paid", origin: "domestic", brands: "国产：兰州生物 罗特威（口服轮状病毒活疫苗 LLR 株）", catchUpUntilMonths: 36, minAgeMonths: 12, minAgeDays: 0, maxAgeMonths: 16, maxAgeDays: 0, note: "1 岁时第 2 剂。" },
        { id: "rv1-3", name: "单价轮状病毒疫苗（国产）", dose: 3, totalDoses: 3, category: "paid", origin: "domestic", brands: "国产：兰州生物 罗特威（口服轮状病毒活疫苗 LLR 株）", catchUpUntilMonths: 36, minAgeMonths: 24, minAgeDays: 0, maxAgeMonths: 36, maxAgeDays: 0, note: "2 岁时第 3 剂。" },
        { id: "rv3-1", name: "三价轮状病毒疫苗（国产）", dose: 1, totalDoses: 3, category: "paid", origin: "domestic", brands: "国产：兰州生物 瑞特威（三价重配轮状病毒减毒活疫苗）", catchUpUntilDays: 84, minAgeMonths: 0, minAgeDays: 42, maxAgeMonths: 0, maxAgeDays: 84, note: "6–12 周龄首剂，间隔 1–2 月，3 剂须在 32 周龄内完成。与五价轮状全程不可混用。" },
        { id: "rv3-2", name: "三价轮状病毒疫苗（国产）", dose: 2, totalDoses: 3, category: "paid", origin: "domestic", brands: "国产：兰州生物 瑞特威（三价重配轮状病毒减毒活疫苗）", catchUpUntilDays: 140, minAgeMonths: 0, minAgeDays: 70, maxAgeMonths: 0, maxAgeDays: 140, note: "与上一剂间隔 1–2 月。" },
        { id: "rv3-3", name: "三价轮状病毒疫苗（国产）", dose: 3, totalDoses: 3, category: "paid", origin: "domestic", brands: "国产：兰州生物 瑞特威（三价重配轮状病毒减毒活疫苗）", catchUpUntilDays: 224, minAgeMonths: 0, minAgeDays: 98, maxAgeMonths: 0, maxAgeDays: 224, note: "3 剂须在 32 周龄（224 天）内完成。" },
        { id: "varicella-1", name: "水痘疫苗", dose: 1, totalDoses: 2, category: "paid", origin: "optional", brands: "国产：上海生物、长春祈健、成都生物；进口：葛兰素史克 威可檬（Varilrix）", minAgeMonths: 12, minAgeDays: 0, maxAgeMonths: 15, maxAgeDays: 0, note: "12 月龄起接种；部分地区已纳入免费。" },
        { id: "varicella-2", name: "水痘疫苗", dose: 2, totalDoses: 2, category: "paid", origin: "optional", brands: "国产：上海生物、长春祈健、成都生物；进口：葛兰素史克 威可檬（Varilrix）", minAgeMonths: 48, minAgeDays: 0, maxAgeMonths: 54, maxAgeDays: 0, note: "4 周岁第 2 剂。" },
        { id: "flu-1", name: "流感疫苗", dose: 1, totalDoses: 2, category: "paid", origin: "optional", brands: "国产：华兰生物（0.25ml / 0.5ml）、科兴、长春生物、雅立峰、百克（鼻喷，见下）；进口：赛诺菲巴斯德 凡尔灵（0.5ml）、葛兰素史克", minAgeMonths: 6, minAgeDays: 0, maxAgeMonths: null, maxAgeDays: 0, note: "6 月龄起可接种；6 月龄–3 岁首次接种需 2 剂（间隔 4 周），3 岁以上首次接种 1 剂，之后每年 1 剂。6–35 月龄用 0.25ml 半剂量，3 岁以上用 0.5ml 全剂量；3 价、4 价均可，2025–2026 季以 3 价为主。" },
        { id: "flu-2", name: "流感疫苗", dose: 2, totalDoses: 2, category: "paid", origin: "optional", brands: "国产：华兰生物（0.25ml / 0.5ml）、科兴、长春生物、雅立峰、百克（鼻喷，见下）；进口：赛诺菲巴斯德 凡尔灵（0.5ml）、葛兰素史克", minAgeMonths: 7, minAgeDays: 0, maxAgeMonths: null, maxAgeDays: 0, note: "与第 1 剂间隔不少于 4 周；之后每年 1 剂。仅 6 月龄–3 岁首次接种需 2 剂，3 岁以上首次接种只需 1 剂；6–35 月龄用 0.25ml 半剂量。" },
        { id: "ev71-1", name: "EV71 手足口病疫苗", dose: 1, totalDoses: 2, category: "paid", origin: "domestic", brands: "国产：科兴、中研（医科院生物，人二倍体细胞）、中国生物，目前无进口产品", catchUpUntilMonths: 60, minAgeMonths: 6, minAgeDays: 0, maxAgeMonths: 60, maxAgeDays: 0, note: "6 月龄–5 岁接种，2 剂间隔 1 个月。" },
        { id: "ev71-2", name: "EV71 手足口病疫苗", dose: 2, totalDoses: 2, category: "paid", origin: "domestic", brands: "国产：科兴、中研（医科院生物，人二倍体细胞）、中国生物，目前无进口产品", catchUpUntilMonths: 61, minAgeMonths: 7, minAgeDays: 0, maxAgeMonths: 61, maxAgeDays: 0, note: "与第 1 剂间隔 1 个月。" },
        { id: "hepa-inact-1", name: "甲肝灭活疫苗", dose: 1, totalDoses: 2, category: "paid", origin: "optional", brands: "国产：科兴 孩尔来福、艾美；进口：葛兰素史克 贺福立适（Havrix）、默沙东 维康特（VAQTA）", minAgeMonths: 18, minAgeDays: 0, maxAgeMonths: 24, maxAgeDays: 0, note: "与甲肝减毒活疫苗二选一。" },
        { id: "hepa-inact-2", name: "甲肝灭活疫苗", dose: 2, totalDoses: 2, category: "paid", origin: "optional", brands: "国产：科兴 孩尔来福、艾美；进口：葛兰素史克 贺福立适（Havrix）、默沙东 维康特（VAQTA）", minAgeMonths: 24, minAgeDays: 0, maxAgeMonths: 30, maxAgeDays: 0, note: "与第 1 剂间隔 6 个月。" },
        { id: "je-i-1", name: "乙脑灭活疫苗", dose: 1, totalDoses: 4, category: "paid", origin: "domestic", brands: "国产：辽宁成大（Vero 细胞），目前无进口产品", minAgeMonths: 8, minAgeDays: 0, maxAgeMonths: 12, maxAgeDays: 0, note: "与免费乙脑减毒活疫苗二选一。8 月龄接种 2 剂（间隔 7–10 天）。" },
        { id: "je-i-2", name: "乙脑灭活疫苗", dose: 2, totalDoses: 4, category: "paid", origin: "domestic", brands: "国产：辽宁成大（Vero 细胞），目前无进口产品", minAgeMonths: 8, minAgeDays: 7, maxAgeMonths: 12, maxAgeDays: 0, note: "与第 1 剂间隔 7–10 天。" },
        { id: "je-i-3", name: "乙脑灭活疫苗", dose: 3, totalDoses: 4, category: "paid", origin: "domestic", brands: "国产：辽宁成大（Vero 细胞），目前无进口产品", minAgeMonths: 24, minAgeDays: 0, maxAgeMonths: 27, maxAgeDays: 0, note: "2 周岁第 3 剂。" },
        { id: "je-i-4", name: "乙脑灭活疫苗", dose: 4, totalDoses: 4, category: "paid", origin: "domestic", brands: "国产：辽宁成大（Vero 细胞），目前无进口产品", minAgeMonths: 72, minAgeDays: 0, maxAgeMonths: 78, maxAgeDays: 0, note: "6 周岁第 4 剂。" },
        { id: "menac-conj-1", name: "A 群 C 群流脑结合疫苗", dose: 1, totalDoses: 3, category: "paid", origin: "domestic", brands: "国产：沃森、罗益、智飞绿竹，目前无进口产品", catchUpUntilMonths: 60, minAgeMonths: 6, minAgeDays: 0, maxAgeMonths: 9, maxAgeDays: 0, note: "替代免费 A 群流脑多糖疫苗；6–11 月龄接种 2 剂，12 月龄加强 1 剂。" },
        { id: "menac-conj-2", name: "A 群 C 群流脑结合疫苗", dose: 2, totalDoses: 3, category: "paid", origin: "domestic", brands: "国产：沃森、罗益、智飞绿竹，目前无进口产品", catchUpUntilMonths: 60, minAgeMonths: 9, minAgeDays: 0, maxAgeMonths: 12, maxAgeDays: 0, note: "与第 1 剂间隔不少于 1 个月。" },
        { id: "menac-conj-3", name: "A 群 C 群流脑结合疫苗", dose: 3, totalDoses: 3, category: "paid", origin: "domestic", brands: "国产：沃森、罗益、智飞绿竹，目前无进口产品", catchUpUntilMonths: 60, minAgeMonths: 12, minAgeDays: 0, maxAgeMonths: 18, maxAgeDays: 0, note: "12 月龄加强 1 剂。" },
        { id: "menacyw-conj-1", name: "ACYW135 群流脑结合疫苗", dose: 1, totalDoses: 2, category: "paid", origin: "domestic", brands: "国产：康希诺、智飞绿竹、沃森，目前无进口产品", catchUpUntilMonths: 60, minAgeMonths: 6, minAgeDays: 0, maxAgeMonths: 9, maxAgeDays: 0, note: "覆盖 A、C、Y、W135 四群；替代免费 A 群流脑，可与 AC 结合二选一。" },
        { id: "menacyw-conj-2", name: "ACYW135 群流脑结合疫苗", dose: 2, totalDoses: 2, category: "paid", origin: "domestic", brands: "国产：康希诺、智飞绿竹、沃森，目前无进口产品", catchUpUntilMonths: 60, minAgeMonths: 8, minAgeDays: 0, maxAgeMonths: 12, maxAgeDays: 0, note: "与第 1 剂间隔 1–2 个月。" },
        { id: "menacyw-ps-1", name: "ACYW135 群流脑多糖疫苗", dose: 1, totalDoses: 2, category: "paid", origin: "domestic", brands: "国产：智飞绿竹、沃森、华兰，目前无进口产品", minAgeMonths: 36, minAgeDays: 0, maxAgeMonths: 42, maxAgeDays: 0, note: "3 周岁第 1 剂，替代免费 A 群 C 群流脑多糖疫苗。" },
        { id: "menacyw-ps-2", name: "ACYW135 群流脑多糖疫苗", dose: 2, totalDoses: 2, category: "paid", origin: "domestic", brands: "国产：智飞绿竹、沃森、华兰，目前无进口产品", minAgeMonths: 72, minAgeDays: 0, maxAgeMonths: 78, maxAgeDays: 0, note: "6 周岁第 2 剂。" },
        { id: "ppv23-1", name: "23 价肺炎球菌多糖疫苗", dose: 1, totalDoses: 1, category: "paid", origin: "optional", brands: "国产：沃森、成都生物、康泰；进口：默沙东 纽莫法（Pneumovax 23）", minAgeMonths: 24, minAgeDays: 0, maxAgeMonths: null, maxAgeDays: 0, note: "2 岁以上高危儿童接种，一般 1 剂；是否接种及是否需加强请咨询医生。已接种 13 价者仍需间隔一定时间后再评估。" },
        { id: "rsv-mab-1", name: "尼塞韦单抗（RSV 合胞病毒单抗）", dose: 1, totalDoses: 1, category: "paid", origin: "imported", brands: "进口：赛诺菲巴斯德 乐唯初（Beyfortus，尼塞韦单抗）；国内尚无同类国产产品", catchUpUntilMonths: 12, minAgeMonths: 0, minAgeDays: 0, maxAgeMonths: 12, maxAgeDays: 0, note: "属于长效单克隆抗体而非传统疫苗，肌内注射 1 剂即可覆盖一个 RSV 流行季。体重 <5kg 用 50mg 规格、≥5kg 用 100mg 规格。最佳时机是 RSV 流行季（约 11 月至次年 3 月）前，或出生后尽早接种。" },
        { id: "hpv9-1", name: "9 价 HPV 疫苗（自费）", dose: 1, totalDoses: 3, category: "paid", origin: "imported", brands: "进口：默沙东 佳达修 9（Gardasil 9）；4 价、2 价自费苗程序类似，可咨询门诊", catchUpUntilMonths: 540, minAgeMonths: 108, minAgeDays: 0, maxAgeMonths: 540, maxAgeDays: 0, note: "9–45 岁女性。9–14 岁接种 2 剂（0、6–12 月）；15 岁以上接种 3 剂（0、2、6 月）。已接种免疫规划免费 HPV 疫苗者不要重复接种。" },
        { id: "hpv9-2", name: "9 价 HPV 疫苗（自费）", dose: 2, totalDoses: 3, category: "paid", origin: "imported", brands: "进口：默沙东 佳达修 9（Gardasil 9）；4 价、2 价自费苗程序类似，可咨询门诊", catchUpUntilMonths: 540, minAgeMonths: 114, minAgeDays: 0, maxAgeMonths: 540, maxAgeDays: 0, note: "与第 1 剂间隔：9–14 岁为 6–12 个月，15 岁以上为 2 个月。" },
        { id: "hpv9-3", name: "9 价 HPV 疫苗（自费）", dose: 3, totalDoses: 3, category: "paid", origin: "imported", brands: "进口：默沙东 佳达修 9（Gardasil 9）；4 价、2 价自费苗程序类似，可咨询门诊", catchUpUntilMonths: 540, minAgeMonths: 114, minAgeDays: 0, maxAgeMonths: 540, maxAgeDays: 0, note: "仅 15 岁以上需要第 3 剂：与第 1 剂间隔 6 个月、与第 2 剂间隔 4 个月。9–14 岁完成 2 剂即可。" },
        { id: "flu-nasal-1", name: "鼻喷流感减毒活疫苗", dose: 1, totalDoses: 1, category: "paid", origin: "domestic", brands: "国产：百克生物 感雾（0.2ml，3 价鼻喷），目前无进口同类产品", catchUpUntilMonths: 204, minAgeMonths: 36, minAgeDays: 0, maxAgeMonths: 204, maxAgeDays: 0, note: "3–17 岁适用，每年 1 剂，双侧鼻腔各喷 0.1ml。与注射型流感疫苗二选一，不要同时接种；哮喘、免疫缺陷、长期使用免疫抑制剂者禁用。" }
      ]
    }
  }
};