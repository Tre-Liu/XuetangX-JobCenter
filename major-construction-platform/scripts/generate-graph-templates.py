#!/usr/bin/env python3
"""Generate styled Excel import templates matching 知识领域图谱导入模板.xlsx."""
from pathlib import Path
import math
import sys
import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill

ROOT = Path(__file__).resolve().parent.parent / "src"

# Exact visual style from src/knowledge-domain/知识领域图谱导入模板.xlsx
NOTICE_FONT = Font(name="等线", size=10, bold=False, color="FFFF0000")
NOTICE_ALIGN = Alignment(horizontal="left", vertical="center", wrap_text=True)

HEADER_FONT = Font(name="等线", size=11, bold=True, color="FFFFFFFF")
HEADER_FILL = PatternFill(fill_type="solid", start_color="FF398BFF", end_color="FF398BFF")
HEADER_ALIGN = Alignment(horizontal="center", vertical="center", wrap_text=True)

BODY_FONT = Font(name="宋体", size=11, bold=False, color="FF000000")
BODY_ALIGN = Alignment(horizontal="left", vertical="center", wrap_text=True)


def _display_width(text: str) -> float:
    return sum(2.0 if ord(ch) > 127 else 1.0 for ch in text)


def _estimate_lines(text: str, col_width: float, safety: float = 0.90) -> int:
    if not text:
        return 1
    usable = max(10.0, (col_width - 2.0) * safety)
    lines = 0
    for para in text.split("\n"):
        lines += max(1, math.ceil(_display_width(para) / usable)) if para else 1
    return max(1, lines)


def build_workbook(out_path: Path, sheets: list[dict]) -> None:
    wb = openpyxl.Workbook()
    wb.remove(wb.active)
    for spec in sheets:
        ws = wb.create_sheet(title=spec["title"])
        headers = spec["headers"]
        widths = spec["widths"]
        col_count = len(headers)

        # Row 1: merged instruction banner (red font)
        ws.cell(row=1, column=1, value=spec["notice"])
        if col_count > 1:
            ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=col_count)
        c1 = ws.cell(row=1, column=1)
        c1.font = NOTICE_FONT
        c1.alignment = NOTICE_ALIGN
        notice_lines = _estimate_lines(spec["notice"], sum(widths), safety=0.90)
        ws.row_dimensions[1].height = max(spec.get("notice_height", 110), math.ceil(notice_lines * 16.5 + 24))

        # Row 2: blue fill, white bold centered headers
        for col_idx, label in enumerate(headers, start=1):
            cell = ws.cell(row=2, column=col_idx, value=label)
            cell.font = HEADER_FONT
            cell.fill = HEADER_FILL
            cell.alignment = HEADER_ALIGN
        ws.row_dimensions[2].height = 26

        # Row 3+: business reference rows
        base_row_height = spec.get("row_height", 28)
        for row_offset, row_values in enumerate(spec.get("rows", []), start=3):
            max_lines = 1
            for col_idx, val in enumerate(row_values, start=1):
                cell = ws.cell(row=row_offset, column=col_idx, value=val)
                cell.font = BODY_FONT
                cell.alignment = BODY_ALIGN
                col_w = widths[col_idx - 1] if col_idx - 1 < len(widths) else 34
                max_lines = max(max_lines, _estimate_lines(str(val or ""), col_w, safety=0.90))
            ws.row_dimensions[row_offset].height = max(base_row_height, math.ceil(max_lines * 19.0 + 14))

        # Column widths
        for col_idx, width in enumerate(widths, start=1):
            col_letter = openpyxl.utils.get_column_letter(col_idx)
            ws.column_dimensions[col_letter].width = width

    out_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out_path)
    print(f"Wrote {out_path}")


def build_ability_template() -> None:
    # 1. 能力维度图谱导入模板
    build_workbook(
        ROOT / "ability-dimension" / "能力图谱导入模板.xlsx",
        [
            {
                "title": "能力图谱",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。每行维护一个能力节点及其直接上级与能力描述，用于构建多级能力树（最多支持七级，即核心能力及六级下钻）。\n"
                    "1. 「能力名称」必填（不超过 160 字）；顶级核心能力的「上级能力」留空，下级能力填写其直接上级的「能力名称」。\n"
                    "2. 同一上级下的能力名称不可重复，不同范围的能力之间没有重名校验；上级能力须在本表中存在，且不可循环引用（若不同分支存在同名上级，可按「上级 > 当前上级」路径填写「上级能力」或紧随对应上级行填写）。\n"
                    "3. 「能力描述」为选填项，用于补充该能力的目标说明、操作要点或评价标准等内容（不超过 1200 字），留空则仅导入层级关系。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 118,
                "headers": ["能力名称*", "上级能力", "能力描述"],
                "widths": [40, 40, 88],
                "row_height": 28,
                "rows": [
                    ["发酵过程控制与放大", "", "掌握发酵过程放大、参数调控及在线监测的核心工程能力。"],
                    ["工艺参数调控", "发酵过程控制与放大", ""],
                    ["溶氧与传质优化", "工艺参数调控", "面向中试放大场景，核算体积传质系数并协同调控搅拌通气参数，实现目标溶氧窗口控制。"],
                    ["补料策略制定", "工艺参数调控", ""],
                    ["无菌与过程监控", "发酵过程控制与放大", ""],
                    ["在线监测数据分析", "无菌与过程监控", "结合发酵时序数据识别溶氧与 pH 漂移，执行离线校验并形成可追溯的偏差排查记录。"],
                    ["生物分离纯化工艺", "", ""],
                    ["下游纯化设计", "生物分离纯化工艺", ""],
                    ["层析纯化集成", "下游纯化设计", "围绕重组蛋白与生物制品建立捕获、中度纯化与精纯正交纯化工艺窗口。"],
                    ["质量控制与合规", "生物分离纯化工艺", ""],
                    ["GMP批次放行核查", "质量控制与合规", "依据质量管理规范核查原始图谱与审计追踪记录，出具数据完整性核查结论。"],
                ],
            },
        ],
    )


def build_quality_template() -> None:
    # 2. 素质目标图谱导入模板
    build_workbook(
        ROOT / "quality-goal" / "素质目标图谱导入模板.xlsx",
        [
            {
                "title": "素质关系",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。每行维护一个素质节点及其直接上级，用于构建多级素质树（1级素质目标及最多 6 级素质点，共支持七级结构）。\n"
                    "1. 「素质名称」必填；顶层素质目标（立柱）的「上级素质」留空，素质点填写其直接上级的「素质名称」。\n"
                    "2. 每张图谱最多支持 36 个顶层素质目标、每个节点下最多 30 个直属素质点、全图最多 2400 个素质点；名称建议全局唯一，同一上级下不可重复，上级须在本表中存在且不可循环引用。\n"
                    "3. 如需维护素质描述等实体信息，请在「素质信息」工作表中按「素质名称」对应填写；如需配置顶檐与价值底座文案，请在「总目标与价值底座」工作表中维护。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 132,
                "headers": ["素质名称*", "上级素质"],
                "widths": [54, 54],
                "row_height": 28,
                "rows": [
                    ["工程伦理与规范意识", ""],
                    ["数据真实与可追溯", "工程伦理与规范意识"],
                    ["原始记录规范填写", "数据真实与可追溯"],
                    ["安全与环保合规", "工程伦理与规范意识"],
                    ["团队协作与沟通素养", ""],
                    ["跨角色协同交付", "团队协作与沟通素养"],
                    ["规范交接班记录", "跨角色协同交付"],
                ],
            },
            {
                "title": "素质信息",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。本表为选填项，用于维护「素质关系」中各素质目标与素质点的详细信息。\n"
                    "1. 「素质名称」须与「素质关系」工作表中的素质名称完全一致，且不可重复填写。\n"
                    "2. 「素质描述」用于补充该素质目标或素质点的内涵说明、实践情境或评价要点（不超过 3000 字）。\n"
                    "3. 未在本表维护的节点可省略，导入时仅保留其层级关系。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 108,
                "headers": ["素质名称*", "素质描述"],
                "widths": [44, 92],
                "row_height": 30,
                "rows": [
                    ["工程伦理与规范意识", "遵守行业法律法规、生物安全与质量管理规范，在实验与生产实践中恪守真实、可追溯与安全底线。"],
                    ["数据真实与可追溯", "按规范记录原始实验与生产数据，严禁篡改或选择性报送结果。"],
                    ["原始记录规范填写", "实验记录即时签注时间、人员与划改理由，保持完整可复核。"],
                    ["安全与环保合规", "主动识别实验与中试中的生物安全与排放风险并落实防控措施。"],
                    ["团队协作与沟通素养", "能在跨学科研发与中试团队中清晰表达技术方案、履职协同并规范完成交接与复盘。"],
                    ["跨角色协同交付", "在上下游工艺交接中明确输入输出标准并按时交付技术文档。"],
                    ["规范交接班记录", "连续实验轮值期间逐项核对关键参数并完成双人签认。"],
                ],
            },
            {
                "title": "总目标与价值底座",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段（仅需填写第 3 行 1 条记录；若不维护本表，导入时将保留当前设置或使用默认文案）。\n"
                    "1. 「顶檐主标题（总目标）」显示在图谱顶部屋檐中央，不超过 60 字（默认：立德树人）。\n"
                    "2. 「顶檐副标题」为选填项，显示在顶檐主标题下方，不超过 120 字；留空则不显示副标题。\n"
                    "3. 「底部价值底座」显示在图谱底部基座中央，不超过 120 字（默认：以社会主义核心价值观为引领）。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 118,
                "headers": ["顶檐主标题（总目标）*", "顶檐副标题", "底部价值底座*"],
                "widths": [38, 52, 52],
                "row_height": 30,
                "rows": [
                    ["立德树人", "生物制造专业 · 素质目标体系", "以社会主义核心价值观为引领"],
                ],
            },
        ],
    )


def build_problem_template() -> None:
    # 3. 专业问题图谱导入模板（问题关系 + 问题信息 2 个 sheet，仅一层问题填写问题维度）
    build_workbook(
        ROOT / "professional-problem" / "专业问题图谱导入模板.xlsx",
        [
            {
                "title": "问题关系",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。每行维护一个问题节点及其直接上级，用于构建多级问题树（最多支持 5 级，一级问题最多 8 个）。\n"
                    "1. 「问题名称」必填；一级问题的「上级问题」留空，下级问题填写其直接上级的「问题名称」。\n"
                    "2. 问题名称建议全局唯一，同一上级下不可重复；上级问题须在本表中存在，且不可循环引用。\n"
                    "3. 如需维护一级问题的问题维度，以及各层级问题的问题描述、答案描述，请在「问题信息」工作表中按「问题名称」对应填写。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 118,
                "headers": ["问题名称*", "上级问题"],
                "widths": [58, 58],
                "row_height": 30,
                "rows": [
                    [
                        "实验室高产菌株放大至中试发酵罐为何产率下降？",
                        "",
                    ],
                    [
                        "如何在供氧传质与细胞剪切保护间平衡放大参数？",
                        "实验室高产菌株放大至中试发酵罐为何产率下降？",
                    ],
                    [
                        "溶氧电极响应滞后如何影响大罐传质系数测定？",
                        "如何在供氧传质与细胞剪切保护间平衡放大参数？",
                    ],
                    [
                        "大罐顶部单点补料引起的浓度梯度如何复现与消除？",
                        "实验室高产菌株放大至中试发酵罐为何产率下降？",
                    ],
                    [
                        "多课程综合实训如何实现全链条交付物衔接？",
                        "",
                    ],
                    [
                        "前序课程菌株性能差异较大时如何保障后续实训开展？",
                        "多课程综合实训如何实现全链条交付物衔接？",
                    ],
                ],
            },
            {
                "title": "问题信息",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。本表为选填项，用于维护「问题关系」中各问题实体的详细信息。\n"
                    "1. 「问题名称」须与「问题关系」工作表中的问题名称完全一致，且不可重复填写。\n"
                    "2. 「问题维度」仅一级问题填写（下级问题留空），支持自定义填写（常用维度如：产业发展、岗位动态、技术演进、社会共性、人才培养、政策标准、其他，不超过 30 字，一级问题留空时默认归为“其他”）。\n"
                    "3. 「问题描述」「答案描述」用于补充该问题的场景矛盾与解决路径或交付物（均不超过 3000 字）；未在本表维护的节点可省略，导入时保留其层级关系。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 118,
                "headers": ["问题名称*", "问题维度", "问题描述", "答案描述"],
                "widths": [48, 22, 68, 68],
                "row_height": 32,
                "rows": [
                    [
                        "实验室高产菌株放大至中试发酵罐为何产率下降？",
                        "产业发展",
                        "摇瓶筛选的高产工程菌进入中试发酵罐后，常受溶氧传质限制与局部底物梯度影响导致滴度下降，如何建立跨尺度诊断闭环？",
                        "结合体积传质系数实测与缩小模拟装置定位瓶颈，输出放大参数修正表与批次复盘报告。",
                    ],
                    [
                        "如何在供氧传质与细胞剪切保护间平衡放大参数？",
                        "",
                        "单纯提高搅拌转速可能造成桨尖线速度超限并损伤细胞，怎样在保证溶氧前提下控制剪切力？",
                        "联立传质关联式与最大桨尖线速度约束，结合桨型组合与背压调控平衡供氧和剪切。",
                    ],
                    [
                        "溶氧电极响应滞后如何影响大罐传质系数测定？",
                        "",
                        "当电极响应时间常数接近传质时间尺度时，动态法拟合易低估真实传质能力，如何修正？",
                        "先标定电极固有响应时间常数并采用一阶滞后模型拟合，或通过尾气气体平衡法在线核算。",
                    ],
                    [
                        "大罐顶部单点补料引起的浓度梯度如何复现与消除？",
                        "",
                        "生产罐混合时间较长导致补料区高糖低氧，实验室怎样复现并提出改造方案？",
                        "采用主罐-塞流旁路双罐模型复现循环停留时间，并在工程上改为中下层多点分布补料。",
                    ],
                    [
                        "多课程综合实训如何实现全链条交付物衔接？",
                        "人才培养",
                        "上游分子构建、中游发酵与下游质控分学期开设，如何以统一目标产物串联各阶段交付物与评价标准？",
                        "制定跨课程交接放行基准线与过程评价量表，形成从工程株档案到终产品检验报告的完整档案。",
                    ],
                    [
                        "前序课程菌株性能差异较大时如何保障后续实训开展？",
                        "",
                        "上游小组筛选出的菌株滴度参差不齐时，如何兼顾探索性与中游发酵课程的教学连续性？",
                        "设定课程交接基准线，达标菌株直接进入中试，未达标组完成排障复盘后领用基准种子库继续训练。",
                    ],
                ],
            },
        ],
    )


def build_panorama_template() -> None:
    # 4. 专业全景图谱导入模板（产业图谱 + 专业图谱 + 课程图谱 3 张工作表）
    build_workbook(
        ROOT / "major-panorama" / "专业全景图谱导入模板.xlsx",
        [
            {
                "title": "产业图谱",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。本表用于维护产业图谱四级结构（产业链 → 产业环节 → 岗位群 → 岗位），逐级填写对应名称即可自动建立上下级关联。\n"
                    "1. 单独维护某一级节点说明时，保留该级及左侧路径列，右侧更低层级列留空；「节点说明」归属本行最右侧的非空节点（不超过 1200 字）。\n"
                    "2. 同一产业环节关联多条产业链，或同一岗位群关联多个产业环节时，分别另起一行填写对应路径即可，系统自动去重合并节点。\n"
                    "3. 若岗位暂未划分岗位群，可留空「岗位群」列并直接填写「产业环节」与「岗位」；若本专业暂不维护产业图谱，可整表留空。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 118,
                "headers": ["产业链*", "产业环节", "岗位群", "岗位", "节点说明"],
                "widths": [28, 30, 26, 30, 56],
                "row_height": 28,
                "rows": [
                    ["生物制造核心产业链", "", "", "", "覆盖上游菌种设计、发酵中试到下游纯化制备的产业链条"],
                    ["生物制造核心产业链", "发酵与过程工程", "", "", "核心工艺放大与过程控制环节"],
                    ["生物制造核心产业链", "发酵与过程工程", "过程工程岗位群", "", "面向中试放大与连续生产过程的岗位群"],
                    ["生物制造核心产业链", "发酵与过程工程", "过程工程岗位群", "发酵工艺工程师", "负责工艺参数优化、溶氧传质核算与批次放行"],
                    ["生物制造核心产业链", "发酵与过程工程", "过程工程岗位群", "过程自动化工程师", "负责发酵在线监测、PAT 控制系统与工艺数据采集"],
                ],
            },
            {
                "title": "专业图谱",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。本表用于维护专业图谱两级结构（培养目标 → 毕业要求）及产业岗位对培养目标的支撑关系。\n"
                    "1. 维护培养目标时，填写「培养目标」及可选的「关联岗位」「节点说明」，并将「毕业要求」留空；培养目标可不关联岗位，关联多个岗位时用中文分号“；”或换行分隔。\n"
                    "2. 维护毕业要求及其与培养目标的对应关系时，同时填写「培养目标」与「毕业要求」及可选的「节点说明」，并将「关联岗位」留空（毕业要求不能关联岗位）。「节点说明」归属本行最深层级节点（有毕业要求归属毕业要求，否则归属培养目标）。\n"
                    "3. 同一毕业要求对应多个培养目标时，分别另起一行填写对应培养目标与毕业要求即可，系统自动去重合并节点。\n"
                    "4. 若本专业暂不维护专业图谱，可整表留空；请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 118,
                "headers": ["培养目标*", "毕业要求", "关联岗位", "节点说明"],
                "widths": [34, 30, 34, 56],
                "row_height": 28,
                "rows": [
                    ["掌握生物制造工程基础", "", "发酵工艺工程师；过程自动化工程师", "具备微生物代谢调控与发酵过程工程基础"],
                    ["具备工程伦理与绿色制造意识", "", "", "恪守生物安全、质量管理规范与绿色低碳发展理念"],
                    ["掌握生物制造工程基础", "工程知识", "", "能够运用数学、生物学与工程原理分析复杂生产问题"],
                ],
            },
            {
                "title": "课程图谱",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。本表用于维护课程图谱三级结构（课程 → 课程目标 → 知识点）及毕业要求对课程目标的支撑关系。\n"
                    "1. 维护课程信息时，填写「课程名称」及可选的「课程模块」「节点说明」，「课程目标」「知识点」「关联毕业要求」留空。\n"
                    "2. 维护课程目标时，填写「课程名称」「课程目标」及可选的「关联毕业要求」「节点说明」，「知识点」留空；仅课程目标可关联毕业要求，关联多项时用中文分号“；”或换行分隔（不同课程可包含同名课程目标，系统按所属课程自动区分）。\n"
                    "3. 维护知识点时，填写「课程名称」「知识点」及可选的「课程目标」「节点说明」，「关联毕业要求」留空；同一知识点关联多个课程目标时，可在「课程目标」列用中文分号“；”分隔或分多行填写。「节点说明」归属本行最深层级节点（有知识点归属知识点，否则有课程目标归属课程目标，否则归属课程）。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 124,
                "headers": ["课程模块", "课程名称*", "课程目标", "知识点", "关联毕业要求", "节点说明"],
                "widths": [16, 26, 24, 28, 32, 52],
                "row_height": 28,
                "rows": [
                    ["专业核心课", "发酵工程", "", "", "", "专业核心课程 · 工艺设计与放大主干课程"],
                    ["", "发酵工程", "课程目标1", "", "工程知识", "掌握发酵动力学模型与过程参数调控方法"],
                    ["", "发酵工程", "课程目标2", "", "工程知识", "能够分析中试放大中的溶氧传质与补料控制策略"],
                    ["", "发酵工程", "课程目标1；课程目标2", "发酵动力学", "", "菌体生长、底物消耗与产物合成耦合方程"],
                ],
            },
        ],
    )


def main() -> None:
    only = set(sys.argv[1:])
    if not only or "ability" in only:
        build_ability_template()
    if not only or "quality" in only:
        build_quality_template()
    if not only or "problem" in only:
        build_problem_template()
    if not only or "panorama" in only:
        build_panorama_template()
    if only and only <= {"ability", "quality", "problem", "panorama"}:
        return


if __name__ == "__main__":
    main()
