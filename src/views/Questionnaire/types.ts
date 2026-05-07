import type { FieldType } from 'vant';

export interface Questionnaire {
    wenjuan_id: number;
    system: string;
    title: string;
    descpt: string;
    code: string;
    type: string;
    is_release: number;
    is_finished: number;
    is_repeat_submit: number;
    is_tentative: number;
    start_at: string;
    end_at: string;
    cover: string;
    bgimg: string;
    views: number;
    result_id: number;
    last_result_id: number;
    change_limit: number;
    score_range: QuestionnaireScoreRange;
    evaluations: any[];
    wenjuan_tags: QuestionnaireWenjuanTag[];
    logics: string;
    questions: QuestionnaireQuestion[];
}

export interface QuestionnaireLogics {
    conditions: QuestionnaireLogicsCondition[];
}

export interface QuestionnaireLogicsCondition {
    maeSelect: string;
    maeOperation: string;
    maeOption: string;
    atoOperation: string;
    atoOption: string;
}

export interface QuestionnaireScoreRange {
    min: number;
    max: number;
}

export interface QuestionnaireWenjuanTag {
    id: number;
    wenjuan_id: number;
    code: string;
    name: string;
    type: string;
}

export interface QuestionnaireQuestion {
    question_id: number;
    wenjuan_id: number;
    type: 'radio' | 'checkbox' | 'textarea' | 'tab';
    title: string;
    descpt: string;
    is_required: number;
    is_prefill: number;
    is_open_descpt: number;
    is_open_score: number;
    is_hidden: number;
    validate: string;
    sort: number;
    uuid: string;
    options: QuestionnaireQuestionOption[];
}

export interface QuestionnaireQuestionOption {
    option_id: number;
    question_id: number;
    wenjuan_id: number;
    type: string;
    text: string;
    img: string;
    descpt: string;
    score: number;
    sort: number;
    uuid: string;
    is_exclusive: number;
    is_append_textarea: number;
    is_append_select: number;
    custom_setting: QuestionnaireQuestionOptionCustomSetting;
}

export interface QuestionnaireQuestionOptionCustomSetting {
    unit: string;
    validate: FieldType;
    selectType: 'checkbox' | 'radio';
    options: string[];
}

export interface QuestionnaireResult {
    wenjuan: QuestionnaireResultWenjuan;
    evaluations: QuestionnaireResultEvaluations[];
    evaluation: QuestionnaireResultEvaluation;
    result_tags: QuestionnaireResultResultTag[];
    result: QuestionnaireResultResult[];
}

export interface QuestionnaireResultWenjuan {
    wenjuan_id: number;
    system: string;
    title: string;
    code: string;
    descpt: string;
    type: string;
    is_finished: number;
    finished_at: string;
    total: number;
}

export interface QuestionnaireResultEvaluation {
    score: number;
    eval_result: string;
    eval_descpt: string;
}

export interface QuestionnaireResultEvaluations {
    id: number;
    min_score: string;
    max_score: string;
    result: string;
    descpt: string;
}

export interface QuestionnaireResultResultTag {
    id: number;
    result_id: number;
    code: string;
    name: string;
    type: string;
    created_at: string;
    updated_at: string;
}

export interface QuestionnaireResultResult {
    question_id: number;
    uuid: string;
    title: string;
    type: 'radio' | 'checkbox' | 'textarea' | 'tab';
    descpt: string;
    is_required: number;
    sort: number;
    score: number;
    upload_img: string;
    input_value: string;
    select_value: string;
    is_hidden: number;
    options: QuestionnaireResultResultOption[];
}

export interface QuestionnaireResultResultOption {
    option_id: number;
    uuid: string;
    type: string;
    text: string;
    img: string;
    descpt: string;
    score: number;
    sort: number;
    upload_img: string;
    input_value: string;
    select_value: string;
    is_exclusive: number;
    is_append_textarea: number;
    is_append_select: number;
}
