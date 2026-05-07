export const QuestionnaireHeader = (props: { title?: string; descpt?: string }) => (
    <div class='questionnaireSubmit-header'>
        <h1>{props.title || '问卷调查'}</h1>
        <p>{props.descpt}</p>
    </div>
);
