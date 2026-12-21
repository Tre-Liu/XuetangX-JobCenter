#!/usr/bin/env python3
"""Generate styled Excel import templates matching 知识领域图谱导入模板.xlsx."""
from pathlib import Path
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


def build_workbook(out_path: Path, sheets: list[dict]) -> None:
    wb = openpyxl.Workbook()
    wb.remove(wb.active)
    for spec in sheets:
        ws = wb.create_sheet(title=spec["title"])
        headers = spec["headers"]
        col_count = len(headers)

        # Row 1: merged instruction banner (red font)
        ws.cell(row=1, column=1, value=spec["notice"])
        if col_count > 1:
            ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=col_count)
        c1 = ws.cell(row=1, column=1)
        c1.font = NOTICE_FONT
        c1.alignment = NOTICE_ALIGN
        ws.row_dimensions[1].height = spec.get("notice_height", 110)

        # Row 2: blue fill, white bold centered headers
        for col_idx, label in enumerate(headers, start=1):
            cell = ws.cell(row=2, column=col_idx, value=label)
            cell.font = HEADER_FONT
            cell.fill = HEADER_FILL
            cell.alignment = HEADER_ALIGN
        ws.row_dimensions[2].height = 22

        # Row 3+: business reference rows
        for row_offset, row_values in enumerate(spec.get("rows", []), start=3):
            for col_idx, val in enumerate(row_values, start=1):
                cell = ws.cell(row=row_offset, column=col_idx, value=val)
                cell.font = BODY_FONT
                cell.alignment = BODY_ALIGN
            ws.row_dimensions[row_offset].height = spec.get("row_height", 24)

        # Column widths
        for col_idx, width in enumerate(spec["widths"], start=1):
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
                "title": "能力关系",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。每行维护一个能力节点及其直接上级，用于构建多级能力树（最多支持七级，即核心能力及六级下钻）。\n"
                    "1. 「能力名称」必填；顶级核心能力的「上级能力」留空，下级能力填写其直接上级的「能力名称」。\n"
                    "2. 能力名称建议全局唯一，同一上级下不可重复；上级能力须在本表中存在，且不可循环引用。\n"
                    "3. 如需维护能力描述等实体信息，请在「能力信息」工作表中按「能力名称」对应填写。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 118,
                "headers": ["能力名称*", "上级能力"],
                "widths": [34, 34],
                "row_height": 24,
                "rows": [
                    ["发酵过程控制与放大", ""],
                    ["工艺参数调控", "发酵过程控制与放大"],
                    ["溶氧与传质优化", "工艺参数调控"],
                    ["补料策略制定", "工艺参数调控"],
                    ["无菌与过程监控", "发酵过程控制与放大"],
                    ["在线监测数据分析", "无菌与过程监控"],
                    ["生物分离纯化工艺", ""],
                    ["下游纯化设计", "生物分离纯化工艺"],
                    ["层析纯化集成", "下游纯化设计"],
                    ["质量控制与合规", "生物分离纯化工艺"],
                    ["GMP批次放行核查", "质量控制与合规"],
                ],
            },
            {
                "title": "能力信息",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。本表为选填项，用于维护「能力关系」中各能力实体的详细信息。\n"
                    "1. 「能力名称」须与「能力关系」工作表中的能力名称完全一致，且不可重复填写。\n"
                    "2. 「能力描述」用于补充该能力的目标说明、操作要点或评价标准等内容（不超过 1200 字）。\n"
                    "3. 未在本表维护的能力节点可省略，导入时仅保留其层级关系。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 104,
                "headers": ["能力名称*", "能力描述"],
                "widths": [34, 68],
                "row_height": 28,
                "rows": [
                    ["发酵过程控制与放大", "掌握发酵过程放大、参数调控及在线监测的核心工程能力。"],
                    ["溶氧与传质优化", "面向中试放大场景，核算体积传质系数并协同调控搅拌通气参数，实现目标溶氧窗口控制。"],
                    ["在线监测数据分析", "结合发酵时序数据识别溶氧与 pH 漂移，执行离线校验并形成可追溯的偏差排查记录。"],
                    ["层析纯化集成", "围绕重组蛋白与生物制品建立捕获、中度纯化与精纯正交纯化工艺窗口。"],
                    ["GMP批次放行核查", "依据质量管理规范核查原始图谱与审计追踪记录，出具数据完整性核查结论。"],
                ],
            },
        ],
    )


def main() -> None:
    only = set(sys.argv[1:])
    if not only or "ability" in only:
        build_ability_template()
    if only and only == {"ability"}:
        return

    # 2. 素质目标图谱导入模板
    build_workbook(
        ROOT / "quality-goal" / "素质目标图谱导入模板.xlsx",
        [
            {
                "title": "素质目标",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。每行填写一个素质目标及其描述与来源，目标名称不可重复。\n"
                    "1. 每张图谱最多支持 36 个素质目标；请先在本表维护素质目标，再在「素质点」表中关联具体素质点。\n"
                    "2. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 90,
                "headers": ["素质目标名称*", "素质目标描述*", "来源"],
                "widths": [30, 62, 32],
                "row_height": 34,
                "rows": [
                    ["工程伦理与规范意识", "遵守行业法律法规、生物安全与质量管理规范，在实验与生产实践中恪守真实、可追溯与安全底线。", "人才培养方案"],
                    ["团队协作与沟通素养", "能在跨学科研发与中试团队中清晰表达技术方案、履职协同并规范完成交接与复盘。", "人才培养方案"],
                ],
            },
            {
                "title": "素质点",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。用于维护各素质目标下的各级素质点，最多支持 6 级层次结构。\n"
                    "1. 「所属素质目标」须与「素质目标」工作表中的目标名称完全一致。\n"
                    "2. 「上级素质点」留空时作为一级素质点；填写上级名称可构建下级层次，同一上级下名称不可重复。\n"
                    "3. 若不同分支存在同名上级，请在「上级路径」中填写 JSON 数组路径，如 [\"数据诚信\",\"记录核验\"]。\n"
                    "4. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 118,
                "headers": ["所属素质目标*", "素质点名称*", "上级素质点", "素质点描述*", "来源", "上级路径"],
                "widths": [28, 26, 26, 58, 28, 36],
                "row_height": 30,
                "rows": [
                    ["工程伦理与规范意识", "数据真实与可追溯", "", "按规范记录原始实验与生产数据，严禁篡改或选择性报送结果。", "人才培养方案", ""],
                    ["工程伦理与规范意识", "原始记录规范填写", "数据真实与可追溯", "实验记录即时签注时间、人员与划改理由，保持完整可复核。", "课程教学标准", ""],
                    ["工程伦理与规范意识", "安全与环保合规", "", "主动识别实验与中试中的生物安全与排放风险并落实防控措施。", "人才培养方案", ""],
                    ["团队协作与沟通素养", "跨角色协同交付", "", "在上下游工艺交接中明确输入输出标准并按时交付技术文档。", "人才培养方案", ""],
                    ["团队协作与沟通素养", "规范交接班记录", "跨角色协同交付", "连续实验轮值期间逐项核对关键参数并完成双人签认。", "实训考核标准", ""],
                ],
            },
        ],
    )

    # 3. 专业问题图谱导入模板（一级问题至五级问题 5 个 sheet，不含编制依据）
    build_workbook(
        ROOT / "professional-problem" / "专业问题图谱导入模板.xlsx",
        [
            {
                "title": "一级问题",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。每张图谱最多设置 8 个一级问题，同一层级下问题名称不可重复。\n"
                    "1. 「问题维度」支持自定义填写（常用维度如：产业发展、岗位动态、技术演进、社会共性、人才培养、政策标准、其他，不超过 30 字，留空时默认归为“其他”）。\n"
                    "2. 建议写清问题描述与答案描述；导入后可在图谱中继续完善。\n"
                    "3. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 104,
                "headers": ["一级问题名称*", "问题维度", "问题描述", "答案描述"],
                "widths": [36, 18, 52, 52],
                "row_height": 38,
                "rows": [
                    [
                        "实验室高产菌株放大至中试发酵罐为何产率下降？",
                        "产业发展",
                        "摇瓶筛选的高产工程菌进入中试发酵罐后，常受溶氧传质限制与局部底物梯度影响导致滴度下降，如何建立跨尺度诊断闭环？",
                        "结合体积传质系数实测与缩小模拟装置定位瓶颈，输出放大参数修正表与批次复盘报告。",
                    ],
                    [
                        "多课程综合实训如何实现全链条交付物衔接？",
                        "人才培养",
                        "上游分子构建、中游发酵与下游质控分学期开设，如何以统一目标产物串联各阶段交付物与评价标准？",
                        "制定跨课程交接放行基准线与过程评价量表，形成从工程株档案到终产品检验报告的完整档案。",
                    ],
                ],
            },
            {
                "title": "二级问题",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。用于维护各一级问题下的二级问题，同一一级问题下名称不可重复（可按需留空）。\n"
                    "1. 「所属一级问题」须与「一级问题」工作表中的一级问题名称完全一致。\n"
                    "2. 增量更新模式下，仅填写需新增或修改的字段，留空字段将保留原有内容。\n"
                    "3. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 100,
                "headers": ["所属一级问题*", "二级问题名称*", "问题描述", "答案描述"],
                "widths": [36, 34, 52, 52],
                "row_height": 38,
                "rows": [
                    [
                        "实验室高产菌株放大至中试发酵罐为何产率下降？",
                        "如何在供氧传质与细胞剪切保护间平衡放大参数？",
                        "单纯提高搅拌转速可能造成桨尖线速度超限并损伤细胞，怎样在保证溶氧前提下控制剪切力？",
                        "联立传质关联式与最大桨尖线速度约束，结合桨型组合与背压调控平衡供氧和剪切。",
                    ],
                    [
                        "实验室高产菌株放大至中试发酵罐为何产率下降？",
                        "大罐顶部单点补料引起的浓度梯度如何复现与消除？",
                        "生产罐混合时间较长导致补料区高糖低氧，实验室怎样复现并提出改造方案？",
                        "采用主罐-塞流旁路双罐模型复现循环停留时间，并在工程上改为中下层多点分布补料。",
                    ],
                    [
                        "多课程综合实训如何实现全链条交付物衔接？",
                        "前序课程菌株性能差异较大时如何保障后续实训开展？",
                        "上游小组筛选出的菌株滴度参差不齐时，如何兼顾探索性与中游发酵课程的教学连续性？",
                        "设定课程交接基准线，达标菌株直接进入中试，未达标组完成排障复盘后领用基准种子库继续训练。",
                    ],
                ],
            },
            {
                "title": "三级问题",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。选填工作表，用于补充二级问题下的三级问题，不需要时可留空不填。\n"
                    "1. 「所属二级问题」直接填写「二级问题」工作表中的二级问题名称；若不同分支存在同名二级问题，请填写路径“一级问题名称 > 二级问题名称”。\n"
                    "2. 同一上级下的三级问题名称不可重复。\n"
                    "3. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 104,
                "headers": ["所属二级问题*", "三级问题名称*", "问题描述", "答案描述"],
                "widths": [38, 34, 52, 52],
                "row_height": 38,
                "rows": [
                    [
                        "如何在供氧传质与细胞剪切保护间平衡放大参数？",
                        "溶氧电极响应滞后如何影响大罐传质系数测定？",
                        "当电极响应时间常数接近传质时间尺度时，动态法拟合易低估真实传质能力，如何修正？",
                        "先标定电极固有响应时间常数并采用一阶滞后模型拟合，或通过尾气气体平衡法在线核算。",
                    ],
                ],
            },
            {
                "title": "四级问题",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。选填工作表，用于补充三级问题下的四级问题，不需要时可留空不填。\n"
                    "1. 「所属三级问题」直接填写「三级问题」工作表中的三级问题名称；若不同分支存在同名三级问题，请按“ > ”拼接完整上级路径。\n"
                    "2. 同一上级下的四级问题名称不可重复。\n"
                    "3. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 104,
                "headers": ["所属三级问题*", "四级问题名称*", "问题描述", "答案描述"],
                "widths": [38, 34, 52, 52],
                "row_height": 38,
                "rows": [],
            },
            {
                "title": "五级问题",
                "notice": (
                    "模板使用说明：\n"
                    "* 为必填字段。选填工作表，用于补充四级问题下的五级问题（全图谱最深支持 5 级），不需要时可留空不填。\n"
                    "1. 「所属四级问题」直接填写「四级问题」工作表中的四级问题名称；若不同分支存在同名四级问题，请按“ > ”拼接完整上级路径。\n"
                    "2. 同一上级下的五级问题名称不可重复。\n"
                    "3. 请不要删除第1行说明和第2行表头，从第3行开始填写，正式导入前请替换为实际内容。"
                ),
                "notice_height": 104,
                "headers": ["所属四级问题*", "五级问题名称*", "问题描述", "答案描述"],
                "widths": [38, 34, 52, 52],
                "row_height": 38,
                "rows": [],
            },
        ],
    )


if __name__ == "__main__":
    main()
