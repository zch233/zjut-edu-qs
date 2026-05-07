export interface Questionnaire {
    code: string;
    descpt: string;
    title: string;
    is_release: number;
    start_at: string;
    end_at: string;
    system: string;
    type: string;
    bgimg: string;
    change_limit: number;
    cover: string;
    views: number;
    wenjuan_id: number;
    content: string;
    questions: QuestionnaireQuestion[];
}

export interface QuestionnaireQuestion {
    descpt: string;
    is_hidden: number;
    is_open_descpt: number;
    is_open_score: number;
    is_required: number;
    question_id: number;
    sort: number;
    title: string;
    type: string;
    uuid: number;
    wenjuan_id: number;
    options?: QuestionnaireQuestionOption[];
    items?: string[];
    input_value?: string;
    options_group?: QuestionnaireQuestionOptionsGroup[];
}

export interface QuestionnaireQuestionOption {
    descpt: string;
    img: string;
    is_append_textarea: number;
    is_exclusive: number;
    option_id: number;
    question_id: number;
    score: number;
    sort: number;
    text: string;
    type: string;
    uuid: string;
    wenjuan_id: number;
    input_value?: string;
    upload_img?: string;
}

export interface QuestionnaireQuestionOptionsGroup {
    title?: string;
    input_value?: string;
    options: QuestionnaireQuestionOption[];
}
