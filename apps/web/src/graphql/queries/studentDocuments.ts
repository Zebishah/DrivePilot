import { gql } from "@apollo/client";

export const MY_STUDENT_DOCUMENTS = gql`
  query MyStudentDocuments {
    myStudentDocuments { id documentType status uploadedAt }
  }
`;

export const MY_STUDENT_DOCUMENT_ACCESS = gql`
  query MyStudentDocumentAccess($documentId: ID!) {
    myStudentDocumentAccess(documentId: $documentId) { id url isImage }
  }
`;
